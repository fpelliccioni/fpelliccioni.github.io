import { cppExamples, declarationsFor } from './cpp-examples.js';
import { projectCppRange } from './cpp-includes.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// Match literals and comments before identifiers so their punctuation is ignored.
const cppTokens = /\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|R"([^\s()\\]{0,16})\([\s\S]*?\)\1"|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|[a-zA-Z_]\w*|[^\s]/g;

export function extractContracts(source, name, draft = false) {
  const tokens = Array.from(source.matchAll(cppTokens)).filter(token => !/^\/[/\*]/.test(token[0]));
  const token = index => tokens[index]?.[0];
  function closeDelimiter(open, closing) {
    const opening = token(open);
    let depth = 1;
    for (let index = open + 1; index < tokens.length; ++index) {
      if (token(index) === opening) ++depth;
      if (token(index) === closing && --depth === 0) return index;
    }
    throw new Error('Unclosed ' + opening + ' in the algorithm declaration');
  }

  function readCapture(open, close) {
    const name = token(open + 1);
    if (!/^[a-zA-Z_]\w*$/.test(name ?? '')) {
      throw new Error('Expected a named postcondition capture.');
    }
    if (open + 2 === close) return { name, expression: name };
    if (token(open + 2) !== '=' || open + 3 === close) {
      throw new Error('Expected a postcondition capture of the form [name = expression].');
    }
    const equals = tokens[open + 2];
    return { name, expression: source.slice(equals.index + 1, tokens[close].index) };
  }
  function arityOf(open, close) {
    if (open + 1 === close) return 0;
    let arity = 1;
    let depth = 0;
    for (let index = open + 1; index < close; ++index) {
      const part = token(index);
      if (part === ',' && depth === 0) ++arity;
      if (['<', '(', '['].includes(part)) ++depth;
      if (['>', ')', ']'].includes(part)) --depth;
    }
    return arity;
  }
  const contracts = [];
  let code = source;
  const declarations = draft
    ? tokens.flatMap((entry, index) => /^[a-zA-Z_]\w*$/.test(entry[0]) &&
      !['pre', 'post'].includes(entry[0]) && token(index + 1) === '('
      ? [{ algorithm: entry[0], declaration: index }]
      : [])
    : declarationsFor(name);
  for (const { algorithm, returnType, arity, declaration: draftDeclaration } of declarations) {
    const returnTokens = returnType ? Array.from(returnType.matchAll(cppTokens), part => part[0]) : [];
    const declaration = draftDeclaration ?? tokens.findIndex((entry, index) =>
      entry[0] === algorithm && token(index + 1) === '(' &&
      returnTokens.every((part, i) => token(index - returnTokens.length + i) === part) &&
      (arity === undefined || arity === arityOf(index + 1, closeDelimiter(index + 1, ')'))),
    );
    if (declaration < 0) continue;

    let index = closeDelimiter(declaration + 1, ')') + 1;
    while ((token(index) === 'pre' || token(index) === 'post') &&
           (token(index + 1) === '(' || token(index + 1) === '[')) {
      const kind = token(index);
      const start = tokens[index].index;
      let open = index + 1;
      let capture;
      if (token(open) === '[') {
        if (kind !== 'post') throw new Error('Captures are supported in postconditions.');
        const close = closeDelimiter(open, ']');
        capture = readCapture(open, close);
        open = close + 1;
      }
      if (token(open) !== '(') throw new Error('Expected a contract condition in parentheses.');
      const end = closeDelimiter(open, ')');
      const stop = tokens[end].index + 1;
      let expressionStart = tokens[open].index + 1;
      let binding;
      if (kind === 'post' && token(open + 2) === ':' && token(open + 3) !== ':' &&
          /^[a-zA-Z_]\w*$/.test(token(open + 1))) {
        binding = token(open + 1);
        expressionStart = tokens[open + 2].index + 1;
      }
      contracts.push({
        algorithm, returnType, arity, declaration: tokens[declaration].index,
        kind, start, stop, binding, capture, expression: source.slice(expressionStart, stop - 1),
      });
      code = code.slice(0, start) + source.slice(start, stop).replace(/[^\r\n]/g, ' ') + code.slice(stop);
      index = end + 1;
    }
  }
  return { code, contracts };
}

export function instrumentBrowserSource(source, tree, name, contracts, draft = false, sourceView) {
  const bytes = encoder.encode(source);
  const offset = byte => decoder.decode(bytes.subarray(0, byte)).length;
  const begin = node => offset(node.range.begin.offset);
  const end = node => offset(node.range.end.offset + node.range.end.tokLen);
  function semicolon(node) {
    const stop = end(node);
    if (source[stop - 1] === ';') return stop;
    const delimiter = /^\s*;/.exec(source.slice(stop));
    if (!delimiter) throw new Error('Expected a semicolon after ' + node.kind);
    return stop + delimiter[0].length;
  }
  function scopeSnapshot(visible) {
    const reads = [];
    for (const [name, initialized] of visible) {
      if (initialized) reads.push(`::lab::snapshot_variable(${JSON.stringify(name)}, ${name});`);
    }
    return '[&] { ' + reads.join(' ') + ' }';
  }
  function probe(start, stop, visible) {
    const point = projectCppRange(sourceView, start, stop);
    if (point.hidden) return 'static_cast<void>(0)';
    return `::lab::scoped_checkpoint(${point.start}, ${point.end}, ${scopeSnapshot(visible)})`;
  }
  const updateScope = visible => `::lab::snapshot_scope(${scopeSnapshot(visible)}); `;
  const edits = [];
  const insert = (at, text) => edits.push({ at, to: at, text });
  const body = declaration => declaration?.inner?.find(node => node.kind === 'CompoundStmt');
  function userDeclaration(node) {
    return node.loc && !node.loc.includedFrom && !node.loc.expansionLoc;
  }
  function statementEnd(statement) {
    if (statement.kind === 'CompoundStmt') return end(statement);
    if (statement.kind === 'WhileStmt' || statement.kind === 'IfStmt') {
      return statementEnd(statement.inner.at(-1));
    }
    return semicolon(statement);
  }

  function captureFields(declaration) {
    let node = declaration.inner?.[0];
    while (node && ['ImplicitCastExpr', 'ExprWithCleanups', 'MaterializeTemporaryExpr', 'CXXBindTemporaryExpr', 'ParenExpr'].includes(node.kind)) {
      node = node.inner?.[0];
    }
    if (node?.kind !== 'LambdaExpr') return [];
    return node.inner.find(child => child.kind === 'CXXRecordDecl')?.inner.filter(child => child.kind === 'FieldDecl') ?? [];
  }

  function trackBindings(statement, visible) {
    if (statement.kind === 'BinaryOperator' && statement.opcode === '=') {
      const [target] = statement.inner;
      const name = target.kind === 'DeclRefExpr' ? target.referencedDecl?.name : undefined;
      if (visible.has(name)) visible.set(name, true);
    }
    if (statement.kind !== 'DeclStmt') return;
    for (const declaration of statement.inner) {
      if (declaration.kind === 'VarDecl' && declaration.name) {
        visible.set(declaration.name, Boolean(declaration.init));
        const captures = captureFields(declaration);
        if (captures.length) {
          // The closure fields are anonymous. Their locations identify the capture names in the editor.
          const names = captures.map(({ loc }) => {
            if (loc?.offset === undefined) return 'nullptr';
            const label = source.slice(offset(loc.offset), offset(loc.offset + loc.tokLen));
            return /^[A-Za-z_]\w*$/.test(label) ? JSON.stringify(label) : 'nullptr';
          });
          insert(semicolon(statement), ` ::lab::set_capture_labels(${declaration.name}, ${names.join(', ')});`);
        }
      } else if (declaration.kind === 'DecompositionDecl') {
        for (const binding of declaration.inner) {
          if (binding.kind === 'BindingDecl') visible.set(binding.name, true);
        }
      }
    }
  }

  function instrumentBlock(statements, visible, instrumentReturn) {
    for (const statement of statements) {
      instrumentStatement(statement, visible, instrumentReturn);
      trackBindings(statement, visible);
    }
  }

  function instrumentBranch(branch, visible, instrumentReturn) {
    const innerScope = new Map(visible);
    if (branch.kind === 'CompoundStmt') {
      instrumentBlock(branch.inner ?? [], innerScope, instrumentReturn);
    } else {
      insert(begin(branch), '{ ');
      instrumentStatement(branch, innerScope, instrumentReturn);
      insert(statementEnd(branch), ' }');
    }
  }

  function instrumentStatement(statement, visible, instrumentReturn) {
    if (statement.kind === 'ReturnStmt') {
      instrumentReturn(statement, visible);
    } else if (statement.kind === 'CompoundStmt') {
      instrumentBranch(statement, visible, instrumentReturn);
    } else if (statement.kind === 'DoStmt') {
      const [branch, condition] = statement.inner;
      instrumentBranch(branch, visible, instrumentReturn);
      insert(begin(condition), `(${probe(begin(condition), end(condition), visible)}, (`);
      insert(end(condition), '))');
    } else if (statement.kind === 'WhileStmt' || statement.kind === 'IfStmt') {
      if (statement.hasInit || statement.hasVar || statement.isConstexpr || statement.isConsteval) {
        throw new Error('The pilot expects a runtime expression as the control-flow condition.');
      }
      const [condition, firstBranch, ...elseBranches] = statement.inner;
      const headerEnd = source.slice(0, begin(firstBranch)).trimEnd().length;
      insert(begin(condition), `(${probe(begin(statement), headerEnd, visible)}, (`);
      insert(end(condition), '))');
      instrumentBranch(firstBranch, visible, instrumentReturn);
      for (const branch of elseBranches) instrumentBranch(branch, visible, instrumentReturn);
    } else {
      insert(begin(statement), probe(begin(statement), semicolon(statement), visible) + '; ');
    }
  }

  function definitions(algorithmName) {
    return tree.inner
      .filter(node => node.name === algorithmName && userDeclaration(node))
      .map(node => node.kind === 'FunctionTemplateDecl' ? node.inner.find(child => child.kind === 'FunctionDecl') : node)
      .filter(node => node?.kind === 'FunctionDecl' && body(node));
  }

  function instrumentAlgorithm(algorithm, returnType, clauses) {
    const statements = body(algorithm)?.inner ?? [];
    if (!statements.length) {
      if (draft && algorithm && !clauses.length) return;
      throw new Error(`No statements found in ${algorithm?.name ?? name}.`);
    }

    const parameters = algorithm.inner.filter(node => node.kind === 'ParmVarDecl' && node.name).map(node => node.name);
    const visible = new Map(parameters.map(name => [name, true]));
    const showSteps = !projectCppRange(sourceView, begin(algorithm), end(algorithm)).hidden;
    function evaluate(expression, names, values = names) {
      return `[&] { return [](${names.map(name => 'auto const& ' + name).join(', ')}) ` +
        `{ return (${expression}); }(${values.join(', ')}); }`;
    }
    const captureVariable = clause => 'lab_contract_capture_' + clause.start;
    function assertion(clause) {
      const { kind, start, stop, expression, binding, capture } = clause;
      const point = projectCppRange(sourceView, start, stop);
      const line = (sourceView?.original ?? source).slice(0, point.start).split('\n').length;
      const names = parameters.filter(name => name !== capture?.name);
      const values = [...names];
      if (capture) {
        names.push(capture.name);
        values.push(captureVariable(clause));
      }
      if (binding) {
        names.push(binding);
        values.push('lab_contract_result');
      }
      return `::lab::check_contract(${evaluate(`static_cast<bool>(${expression})`, names, values)}, ` +
        `${kind === 'post' ? 1 : 0}, ${line}, ${point.start}, ${point.end}); `;
    }

    const entry = begin(statements[0]);
    if (showSteps && clauses.some(clause => clause.kind === 'pre')) insert(entry, updateScope(visible));
    for (const contract of clauses.filter(clause => clause.kind === 'pre')) {
      insert(entry, assertion(contract));
    }
    const posts = clauses.filter(clause => clause.kind === 'post');
    if (!showSteps && !posts.length) return;
    for (const clause of posts.filter(post => post.capture)) {
      insert(entry, `auto const ${captureVariable(clause)} = ` +
        `::lab::capture_contract(${evaluate(clause.capture.expression, parameters)}); `);
    }
    function instrumentReturn(statement, visible) {
      const after = semicolon(statement);
      insert(begin(statement), probe(begin(statement), after, visible) + '; ');
      if (!posts.length) return;

      edits.push({
        at: begin(statement),
        to: begin(statement) + 'return'.length,
        text: `${returnType} lab_contract_result =`,
      });
      insert(after, ' ' + (showSteps ? updateScope(visible) : '') + posts.map(assertion).join('') + 'return lab_contract_result;');
    }
    instrumentBlock(statements, visible, instrumentReturn);
  }

  if (draft) {
    const names = new Set(tree.inner.filter(node => userDeclaration(node) && node.name !== 'run').map(node => node.name));
    for (const algorithmName of names) {
      for (const algorithm of definitions(algorithmName)) {
        const clauses = contracts.filter(clause => clause.declaration === offset(algorithm.loc.offset));
        const type = algorithm.type.qualType.split(' (')[0];
        instrumentAlgorithm(algorithm, type === 'auto' ? 'decltype(auto)' : type, clauses);
      }
    }
  } else {
    for (const { algorithm: algorithmName, returnType, arity } of declarationsFor(name)) {
      const overloads = definitions(algorithmName);
      const algorithm = overloads.length === 1 && arity === undefined
        ? overloads[0]
        : overloads.find(node => node.type.qualType.startsWith(returnType + ' (') &&
          (arity === undefined || node.inner.filter(child => child.kind === 'ParmVarDecl').length === arity));
      const clauses = contracts.filter(clause =>
        clause.algorithm === algorithmName && clause.returnType === returnType && clause.arity === arity);
      instrumentAlgorithm(algorithm, returnType, clauses);
    }
  }
  const run = tree.inner.find(node => node.name === 'run' && node.kind === 'FunctionDecl' && userDeclaration(node));
  const demo = body(run);
  if (!demo) throw new Error('The pilot expects an example in run().');
  const demoStatements = demo.inner ?? [];
  const demoScope = new Map();
  instrumentBlock(demoStatements, demoScope, (statement, visible) => {
    insert(begin(statement), probe(begin(statement), semicolon(statement), visible) + '; ');
  });
  insert(end(demo) - 1, updateScope(demoScope));

  const predicate = cppExamples[name]?.predicate;
  const predicateArgument = typeof predicate === 'number' ? predicate + 1 : 3;
  function observePredicates(node) {
    if (node.kind === 'CallExpr' && node.inner.length > predicateArgument) {
      let callee = node.inner[0];
      while (callee.kind === 'ImplicitCastExpr' || callee.kind === 'ParenExpr') callee = callee.inner[0];
      if (callee.referencedDecl?.name === name) {
        const argument = node.inner[predicateArgument];
        const expression = source.slice(begin(argument), end(argument));
        const label = /^\w+$/.test(expression) ? expression : 'p';
        insert(begin(argument), `::lab::observe(${JSON.stringify(label)}, `);
        insert(end(argument), ')');
      }
    }
    for (const child of node.inner ?? []) observePredicates(child);
  }
  if (predicate !== undefined) observePredicates(demo);

  // Apply same-position insertions in declaration order.
  let generated = '';
  let position = 0;
  for (const { at, to, text } of edits.sort((a, b) => a.at - b.at || a.to - b.to)) {
    generated += source.slice(position, at) + text;
    position = to;
  }
  return { code: generated + source.slice(position) };
}
