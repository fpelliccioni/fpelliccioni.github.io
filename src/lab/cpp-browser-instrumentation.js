import { algorithmsFor, cppExamples, returnTypeFor } from './cpp-examples.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// Match literals and comments before identifiers so their punctuation is ignored.
const cppTokens = /\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|R"([^\s()\\]{0,16})\([\s\S]*?\)\1"|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|[a-zA-Z_]\w*|[^\s]/g;

export function extractContracts(source, name) {
  const tokens = Array.from(source.matchAll(cppTokens)).filter(token => !/^\/[/\*]/.test(token[0]));
  const token = index => tokens[index]?.[0];
  function closeParen(open) {
    let depth = 1;
    for (let index = open + 1; index < tokens.length; ++index) {
      if (token(index) === '(') ++depth;
      if (token(index) === ')' && --depth === 0) return index;
    }
    throw new Error('Unclosed parenthesis in the search declaration');
  }
  const contracts = [];
  let code = source;
  for (const algorithm of algorithmsFor(name)) {
    const returnTokens = Array.from(returnTypeFor(algorithm).matchAll(cppTokens), part => part[0]);
    const declaration = tokens.findIndex((entry, index) =>
      entry[0] === algorithm && token(index + 1) === '(' &&
      returnTokens.every((part, i) => token(index - returnTokens.length + i) === part),
    );
    if (declaration < 0) continue;

    let index = closeParen(declaration + 1) + 1;
    while ((token(index) === 'pre' || token(index) === 'post') && token(index + 1) === '(') {
      const kind = token(index);
      const end = closeParen(index + 1);
      const start = tokens[index].index;
      const stop = tokens[end].index + 1;
      let expressionStart = tokens[index + 1].index + 1;
      let binding;
      if (kind === 'post' && token(index + 3) === ':' && token(index + 4) !== ':' &&
          /^[a-zA-Z_]\w*$/.test(token(index + 2))) {
        binding = token(index + 2);
        expressionStart = tokens[index + 3].index + 1;
      }
      contracts.push({ algorithm, kind, start, stop, binding, expression: source.slice(expressionStart, stop - 1) });
      code = code.slice(0, start) + source.slice(start, stop).replace(/[^\r\n]/g, ' ') + code.slice(stop);
      index = end + 1;
    }
  }
  return { code, contracts };
}

export function instrumentBrowserSource(source, tree, name, contracts) {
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
  const probe = (start, stop) => `::lab::checkpoint(${start}, ${stop}); `;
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

  function instrumentBranch(branch, instrumentReturn) {
    if (branch.kind === 'CompoundStmt') {
      for (const statement of branch.inner ?? []) instrumentStatement(statement, instrumentReturn);
    } else {
      insert(begin(branch), '{ ');
      instrumentStatement(branch, instrumentReturn);
      insert(statementEnd(branch), ' }');
    }
  }

  function instrumentStatement(statement, instrumentReturn) {
    if (statement.kind === 'ReturnStmt') {
      instrumentReturn(statement);
    } else if (statement.kind === 'WhileStmt' || statement.kind === 'IfStmt') {
      if (statement.hasInit || statement.hasVar || statement.isConstexpr || statement.isConsteval) {
        throw new Error('The pilot expects a runtime expression as the control-flow condition.');
      }
      const [condition, firstBranch, ...elseBranches] = statement.inner;
      const headerEnd = source.slice(0, begin(firstBranch)).trimEnd().length;
      insert(begin(condition), `(::lab::checkpoint(${begin(statement)}, ${headerEnd}), (`);
      insert(end(condition), '))');
      instrumentBranch(firstBranch, instrumentReturn);
      for (const branch of elseBranches) instrumentBranch(branch, instrumentReturn);
    } else {
      insert(begin(statement), probe(begin(statement), semicolon(statement)));
    }
  }

  function instrumentAlgorithm(name) {
    const algorithm = tree.inner.find(node =>
      node.name === name && node.kind === 'FunctionTemplateDecl' && userDeclaration(node),
    )?.inner.find(node => node.kind === 'FunctionDecl');
    const statements = body(algorithm)?.inner ?? [];
    const result = statements.at(-1);
    if (result?.kind !== 'ReturnStmt') {
      throw new Error(`The pilot expects a return at the end of ${name}.`);
    }

    const parameters = algorithm.inner.filter(node => node.kind === 'ParmVarDecl').map(node => node.name);
    function assertion({ kind, start, stop, expression, binding }) {
      const line = source.slice(0, start).split('\n').length;
      const names = binding ? [...parameters, binding] : parameters;
      const argumentsList = binding ? [...parameters, 'lab_contract_result'] : parameters;
      return `::lab::check_contract([&] { return [](${names.map(name => 'auto const& ' + name).join(', ')}) ` +
        `{ return static_cast<bool>(${expression}); }(${argumentsList.join(', ')}); }, ` +
        `${kind === 'post' ? 1 : 0}, ${line}, ${start}, ${stop}); `;
    }

    const clauses = contracts.filter(clause => clause.algorithm === name);
    for (const contract of clauses.filter(clause => clause.kind === 'pre')) {
      insert(begin(statements[0]), assertion(contract));
    }
    const posts = clauses.filter(clause => clause.kind === 'post');
    function instrumentReturn(statement) {
      const after = semicolon(statement);
      insert(begin(statement), probe(begin(statement), after));
      if (!posts.length) return;

      edits.push({
        at: begin(statement),
        to: begin(statement) + 'return'.length,
        text: `${returnTypeFor(name)} lab_contract_result =`,
      });
      insert(after, ' ' + posts.map(assertion).join('') + 'return lab_contract_result;');
    }
    for (const statement of statements) instrumentStatement(statement, instrumentReturn);
  }

  for (const algorithm of algorithmsFor(name)) instrumentAlgorithm(algorithm);
  const run = tree.inner.find(node => node.name === 'run' && node.kind === 'FunctionDecl' && userDeclaration(node));
  const demoStatements = body(run)?.inner ?? [];
  const data = demoStatements.find(node => node.inner?.[0]?.name === 'data');
  if (!data) throw new Error('The pilot expects run() to declare an array named data.');
  for (const statement of demoStatements) {
    insert(begin(statement), probe(begin(statement), semicolon(statement)));
  }
  insert(semicolon(data), ' ::lab::register_sequence(data);');

  const example = cppExamples[name];
  let predicate;
  if (example.result === 'variables') {
    for (const statement of demoStatements) {
      const variable = statement.kind === 'DeclStmt' && statement.inner[0];
      if (variable?.kind === 'VarDecl' && /^(const )?int$/.test(variable.type.qualType) && variable.init) {
        insert(semicolon(statement), ` ::lab::integer_variable(${JSON.stringify(variable.name)}, ${variable.name});`);
      }
    }
  } else {
    const selected = demoStatements.find(node => node.inner?.[0]?.name === 'result');
    let call = selected?.inner[0]?.inner[0];
    while (call?.kind === 'ImplicitCastExpr' || call?.kind === 'ExprWithCleanups') call = call.inner[0];
    if (call?.kind !== 'CallExpr' || call.inner.length !== 4) {
      throw new Error('The pilot expects run() to assign the three-argument search to result.');
    }
    const resultProbe = {
      boolean: ' ::lab::result_boolean(result);',
      integer: ' ::lab::integer_variable("result", result);',
      countedSearch: ' ::lab::result_at(result.iterator.position); ::lab::integer_variable("remaining", result.remaining);',
    };
    insert(semicolon(selected), resultProbe[example.result] ?? ' ::lab::result_at(result.position);');
    if (example.predicate) {
      insert(begin(call.inner[3]), '::lab::observe(');
      insert(end(call.inner[3]), ')');
      predicate = source.slice(begin(call.inner[3]), end(call.inner[3]));
    }
  }

  // Apply same-position insertions in declaration order.
  let generated = '';
  let position = 0;
  for (const { at, to, text } of edits.sort((a, b) => a.at - b.at || a.to - b.to)) {
    generated += source.slice(position, at) + text;
    position = to;
  }
  return { code: generated + source.slice(position), predicate: /^\w+$/.test(predicate ?? '') ? predicate : 'p' };
}
