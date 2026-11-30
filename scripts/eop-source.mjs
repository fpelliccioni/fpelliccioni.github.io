const tokens =
  /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[a-zA-Z_]\w*|[^\s]/g;
const comment = /^\/[/\*]/;
const identifier = /^[a-zA-Z_]\w*$/;
const typeFunctions =
  'Arity|ValueType|DistanceType|Domain|Codomain|InputType|UnderlyingType|QuotientType|WeightType|IteratorType';
const typeApplication = new RegExp(`\\b(${typeFunctions})\\(\\s*([^()]+?)\\s*\\)`, 'g');
const typeCalls = (text) => {
  let previous;
  do {
    previous = text;
    text = text.replace(typeApplication, '$1<$2>');
  } while (previous !== text);
  return text;
};

const chapterMarker = /^\/\/\s*Chapter\s+(\d+)\./;
const exerciseMarker = /^\/\/\s*Exercise\s+(\d+\.\d+)/m;

function splitTopLevel(text, delimiter, brackets = '(<') {
  let depth = 0;
  const parts = [];
  let start = 0;
  for (let i = 0; i < text.length; ++i) {
    if (brackets.includes(text[i])) ++depth;
    if (text[i] === ')' || (brackets.includes('<') && text[i] === '>')) --depth;
    if (depth === 0 && text.startsWith(delimiter, i)) {
      parts.push(text.slice(start, i).trim());
      i += delimiter.length - 1;
      start = i + 1;
    }
  }
  parts.push(text.slice(start).trim());
  return parts;
}

export function readHeader(input) {
  const source = input.replace(/\r\n?/g, '\n');
  const license = source.match(/^\/\/ Copyright[^\n]*\n(?:(?:\/\/[^\n]*)\n)*/m)?.[0];
  if (!license)
    throw new Error('Expected the copyright and permission notice from the EoP header.');
  const lexicalSource = source.replace(/^\s*#[^\n]*/gm, (directive) =>
    directive.replace(/[^\n]/g, ' '),
  );
  let chapter;
  let pending = [];
  let depth = 0;
  let declaration;
  const functions = new Map();
  const exercises = new Set();
  for (const token of lexicalSource.matchAll(tokens)) {
    const value = token[0];
    if (comment.test(value)) {
      if (depth !== 0) continue;
      const nextChapter = chapterMarker.exec(value);
      if (nextChapter) chapter = Number(nextChapter[1]);
      const nextExercise = exerciseMarker.exec(value);
      if (nextExercise) {
        exercises.add(nextExercise[1]);
      }
      continue;
    }
    if (value === '{' && depth++ === 0) {
      declaration = functionHeader(source, pending);
      pending = [];
    } else if (value === '}' && --depth === 0) {
      if (declaration) {
        const { name, start, arity } = declaration;
        const definition = {
          name,
          chapter,
          arity,
          line: source.slice(0, start).split('\n').length,
          header: source.slice(start, declaration.stop).trim(),
          body: source.slice(declaration.stop, token.index + 1),
        };
        if (!functions.has(name)) functions.set(name, []);
        functions.get(name).push(definition);
        declaration = undefined;
      }
    } else if (depth === 0) {
      if (value === ';') pending = [];
      else pending.push(token);
    }
  }
  return { functions, exercises: [...exercises], license };
}

function functionHeader(source, pending) {
  if (pending.at(-1)?.[0] !== ')') return;
  let depth = 0;
  for (let i = pending.length - 1; i >= 1; --i) {
    const value = pending[i][0];
    if (value === ')') ++depth;
    if (value !== '(' || --depth !== 0) continue;
    const name = pending[i - 1][0];
    if (i < 2 || !identifier.test(name) || name === 'requires') return;
    if (pending.slice(0, i - 1).some((token) => ['operator', 'namespace'].includes(token[0])))
      return;
    const params = source.slice(pending[i].index + 1, pending.at(-1).index).trim();
    return {
      name,
      start: pending[0].index,
      stop: pending.at(-1).index + 1,
      arity: params && params !== 'void' ? splitTopLevel(params, ',').length : 0,
    };
  }
}

function constraints(requirements) {
  const terms = splitTopLevel(requirements, '&&', '(').map(typeCalls);
  const domains = new Map();
  for (const term of terms) {
    const sides = term.split(/\s*==\s*/);
    if (sides.length !== 2) continue;
    const domain = sides.findIndex((side) => /^Domain<\w+>$/.test(side));
    if (domain !== -1) domains.set(sides[domain], sides[1 - domain]);
  }
  const folded = new Set();
  const modern = terms.map((term) => {
    const operation = /^(UnaryPredicate|Relation)\((\w+)\)$/.exec(term);
    const domain = operation && `Domain<${operation[2]}>`;
    if (domains.has(domain)) {
      folded.add(domain);
      return `${operation[1]}<${operation[2]}, ${domains.get(domain)}>`;
    }
    if (term.includes('==')) {
      const [left, right] = term.split(/\s*==\s*/);
      if ([left, right].some((side) => /^Arity<|^\d+$/.test(side))) return `(${term})`;
      return `SameAs<${left}, ${right}>`;
    }
    return term.replace(/^(\w+)\((.+)\)$/, '$1<$2>');
  });
  return modern
    .filter(
      (term, index) =>
        !terms[index].includes('==') ||
        !terms[index].split(/\s*==\s*/).some((side) => folded.has(side)),
    )
    .join(' && ');
}

export function constrainTypeParameters(source) {
  return source.replace(
    /^([ \t]*)template[ \t]*<([^\n]+)>\n([ \t]+)requires ([^\n]+)\n/gm,
    (header, margin, parameters, indent, clause) => {
      if (clause.includes('||')) return header;
      const terms = clause.split(' && ');
      const termCount = terms.length;
      const declarations = splitTopLevel(parameters, ',');
      const names = declarations.map(parameter => /\b([a-zA-Z_]\w*)$/.exec(parameter)?.[1]);
      if (names.some(name => !name)) return header;
      const plainType = /^(?:typename|class) [a-zA-Z_]\w*$/;
      // Constraints on the template head precede the requires-clause, in parameter order.
      const lastConstrained = declarations.findLastIndex(parameter => !plainType.test(parameter));
      const constrained = declarations.map((parameter, index) => {
        if (index <= lastConstrained) return parameter;
        const name = names[index];
        const readable = terms[0] === `Readable<${name}>`;
        const iterator = terms[1]?.match(/^(Iterator|BidirectionalIterator)<(\w+)>$/);
        if (readable && iterator?.[2] === name) {
          terms.splice(0, 2);
          return `Readable${iterator[1]} ${name}`;
        }
        const concept = /^((?:[a-zA-Z_]\w*::)*[a-zA-Z_]\w*)<(.+)>$/.exec(terms[0] ?? '');
        if (!concept) return parameter;
        const [argument, ...otherArguments] = splitTopLevel(concept[2], ',');
        if (argument !== name || otherArguments.some(other =>
          (other.match(/\b[a-zA-Z_]\w*\b/g) ?? []).some(token => names.indexOf(token) >= index),
        )) return parameter;
        terms.shift();
        const argumentsSuffix = otherArguments.length ? `<${otherArguments.join(', ')}>` : '';
        return `${concept[1]}${argumentsSuffix} ${name}`;
      });
      if (terms.length === termCount) return header;
      return `${margin}template <${constrained.join(', ')}>\n` +
        (terms.length ? `${indent}requires ${terms.join(' && ')}\n` : '');
    },
  );
}

function upgradeHeader(header) {
  const requires = /\brequires\s*\(/.exec(header);
  if (requires) {
    const start = requires.index + requires[0].length;
    let depth = 1;
    let end = start;
    while (depth > 0 && end < header.length) {
      if (header[end] === '(') ++depth;
      if (header[end] === ')') --depth;
      ++end;
    }
    header =
      header.slice(0, requires.index) +
      'requires ' +
      constraints(header.slice(start, end - 1)) +
      header.slice(end);
  }
  const modern = typeCalls(header)
    .replace(/\btemplate[ \t]*</g, 'template <')
    .replace(/\bconst ((?:[\w:]+)(?:<[^<>]+>)?)\s*([&*])/g, '$1 const$2')
    .replace(/\n(\w+)\n(\w+\()/g, '\n$1 $2')
    .replace(/,\s+typename/g, ', typename');
  return constrainTypeParameters(modern);
}

function contractExpression(value) {
  const bounded = /^\\(?:func|property)\{readable\\_bounded\\_range\}\((\w+),\s*(\w+)\)(.*)$/.exec(
    value,
  );
  if (bounded) {
    const [, f, l, rest] = bounded;
    if (!rest || rest === ` \\wedge ${f} \\neq ${l}`) {
      return `readable_bounded_range(${f}, ${l})` + (rest ? ` && ${f} != ${l}` : '');
    }
  }
  if (value === 'a \\geq 0 \\wedge b > 0') return 'a >= 0 && b > 0';
  if (value === 'a \\geq b > 0') return 'a >= b && b > 0';
  if (value === '(f, l] \\text{ is a readable bounded half-open on left range}') {
    return 'readable_bounded_range(f, l)';
  }
  if (value === 'a \\geq 0 \\wedge b \\geq 0 \\wedge \\neg(a = 0 \\wedge b = 0)') {
    return 'a >= 0 && b >= 0 && (a != 0 || b != 0)';
  }
}

export function normalizeDefinition(definition) {
  const header = upgradeHeader(definition.header);
  const clauses = [];
  const body = definition.body
    .trimStart()
    .replace(/[ \t]+$/gm, '')
    .replace(/^([^\S\n]*)\/\/ Precondition: \$(.+)\$\n/gm, (line, _indent, expression) => {
      const contract = contractExpression(expression);
      if (!contract) return line;
      clauses.push(`    pre(${contract})`);
      return '';
    })
    .replace(
      /^[^\S\n]*\/\/ Postcondition: \$(\\neg )?p\(\\func\{source\}\((\w+)\)\)\$\n/gm,
      (line, negated, result) => {
        const returned = [...definition.body.matchAll(/\breturn\s+([^;]+);/g)];
        if (!returned.length || returned.some((match) => match[1].trim() !== result)) return line;
        clauses.push(`    post(r: ${negated ? '!' : ''}p(source(r)))`);
        return '';
      },
    )
    .replace(
      /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^/"'\n]+|./g,
      (chunk) => (/^(?:\/[/\*]|["'])/.test(chunk) ? chunk : typeCalls(chunk).replace(
        /\btypedef[ \t]+([^;\r\n]+?)[ \t]+([a-zA-Z_]\w*)[ \t]*;/g,
        'using $2 = $1;',
      )),
    );
  return [header, ...clauses].join('\n') + ' ' + body;
}

export function returnTypeOf(code, name) {
  const signature = code.slice(0, code.indexOf(name + '(')).trim();
  return signature.split('\n').at(-1).trim();
}
