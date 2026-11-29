import { parse } from 'acorn';

const emitOperator = new Map(
  Object.entries({
    '===': '==',
    '!==': '!=',
    '==': '==',
    '!=': '!=',
    '<': '<',
    '<=': '<=',
    '>': '>',
    '>=': '>=',
    '+': '+',
    '-': '-',
    '*': '*',
    '%': '%',
    '&': '&',
    '|': '|',
    '^': '^',
    '&&': '&&',
    '||': '||',
  }),
);
const binaryHelpers = {
  equal: '==',
  eq: '==',
  lt: '<',
  lte: '<=',
  gt: '>',
  gte: '>=',
  add: '+',
  multiply: '*',
};
const monoidAlgorithms = new Set([
  'largest_doubling',
  'slow_remainder',
  'slow_quotient',
  'remainder_nonnegative',
  'remainder_nonnegative_iterative',
  'subtractive_gcd',
  'fast_subtractive_gcd',
  'quotient_remainder_nonnegative',
  'quotient_remainder_nonnegative_iterative',
]);
const cppReserved = new Set([
  'auto',
  'bool',
  'break',
  'case',
  'char',
  'class',
  'concept',
  'const',
  'continue',
  'default',
  'delete',
  'double',
  'enum',
  'explicit',
  'extern',
  'float',
  'friend',
  'inline',
  'int',
  'long',
  'namespace',
  'new',
  'operator',
  'private',
  'protected',
  'public',
  'register',
  'requires',
  'short',
  'signed',
  'sizeof',
  'static',
  'struct',
  'template',
  'this',
  'throw',
  'try',
  'typedef',
  'typename',
  'union',
  'unsigned',
  'void',
  'volatile',
]);

function unsupported(node) {
  throw new Error('Unsupported TypeScript expression or statement: ' + (node?.type ?? 'missing'));
}

function integer(value) {
  if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
    throw new Error('The lab draws arrays of 32-bit integers.');
  }
  return value;
}

function integerLiteral(node) {
  if (node?.type === 'Literal') return integer(node.value);
  if (
    node?.type === 'UnaryExpression' &&
    node.operator === '-' &&
    node.argument.type === 'Literal'
  ) {
    return integer(-node.argument.value);
  }
  return unsupported(node);
}

function cppCharacter(code) {
  if (code === 39 || code === 92) return "'\\" + String.fromCharCode(code) + "'";
  return code >= 32 && code <= 126 ? "'" + String.fromCharCode(code) + "'" : String(code);
}

export function translateRun(name, body, source, usageName = name) {
  let seed = 42;
  let called = false;
  let displayed = 0;

  function sample(from, width) {
    if (width <= 0) throw new Error('Invalid sample interval.');
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return integer(from + (seed % width));
  }

  function id(node) {
    if (
      node.type !== 'Identifier' ||
      !/^[a-zA-Z_]\w*$/.test(node.name) ||
      cppReserved.has(node.name) ||
      node.name.startsWith('__') ||
      node.name === 'undefined'
    ) {
      return unsupported(node);
    }
    return node.name;
  }

  function elements(node) {
    if (node.type === 'ArrayExpression') return node.elements.map(integerLiteral);
    if (node.type !== 'CallExpression') return unsupported(node);
    const helper = id(node.callee);
    if (
      helper === 'array_from' &&
      node.arguments[0]?.type === 'Literal' &&
      typeof node.arguments[0].value === 'string' &&
      node.arguments.length === 1
    ) {
      return node.arguments[0].value.split('').map((char) => cppCharacter(char.charCodeAt(0)));
    }
    const [n, from, to] = node.arguments.map(integerLiteral);
    const count = n || 10;
    if (count < 1 || count > 128) throw new Error('Unsupported generated sequence size.');
    switch (helper) {
      case 'array_random':
        return Array.from({ length: count }, () => sample(from || 0, to || 99));
      case 'array_all_equal':
        return Array(count).fill(from || 1);
      case 'array_ascending':
        return Array.from({ length: count }, (_, i) => integer((from ?? 0) + i));
      case 'array_descending':
        return Array.from({ length: count }, (_, i) => integer((from || count - 1) - i));
      default:
        return unsupported(node);
    }
  }

  function call(node) {
    const identifier = id(node.callee);
    const fn = identifier === usageName ? name : identifier;
    if (fn === name) called = true;
    if (fn === 'random_int') {
      const [from, width] = node.arguments.map(integerLiteral);
      return String(sample(from || 0, width || 99));
    }
    if (
      ['predicate', 'relation', 'binary_operation', 'unary_operation'].includes(fn) &&
      node.arguments.length === 1
    ) {
      return expression(node.arguments[0]);
    }
    const params = node.arguments.slice();
    if (monoidAlgorithms.has(fn) && params.at(-1)?.name === 'integer_monoid') params.pop();
    const args = params.flatMap((arg) => {
      if (arg.type !== 'SpreadElement') return [expression(arg)];
      const range = arg.argument;
      if (
        range.type !== 'CallExpression' ||
        range.callee.name !== 'rng' ||
        range.arguments.length !== 1 ||
        range.arguments[0].type !== 'Identifier'
      )
        return unsupported(arg);
      const sequence = id(range.arguments[0]);
      return ['begin(' + sequence + ')', 'end(' + sequence + ')'];
    });
    if (fn !== name && Object.hasOwn(binaryHelpers, fn) && args.length === 2) {
      return '(' + args.join(' ' + binaryHelpers[fn] + ' ') + ')';
    }
    // Select the book's algorithm when libc++ exposes a competing overload.
    const callee = fn === name && fn === 'find' ? '::find' :
      fn === name && fn === 'abs' ? '::abs<>' : fn;
    return callee + '(' + args.join(', ') + ')';
  }

  function expression(node) {
    switch (node?.type) {
      case 'Identifier':
        if (node.name !== name && Object.hasOwn(binaryHelpers, node.name)) {
          return '[](auto l, auto r) { return l ' + binaryHelpers[node.name] + ' r; }';
        }
        return id(node);
      case 'Literal':
        if (typeof node.value === 'boolean') return String(node.value);
        if (typeof node.value === 'number' && Number.isFinite(node.value))
          return String(node.value);
        if (typeof node.value === 'string' && node.value.length === 1) {
          return cppCharacter(node.value.charCodeAt(0));
        }
        break;
      case 'CallExpression':
        return call(node);
      case 'BinaryExpression':
      case 'LogicalExpression':
        if (emitOperator.has(node.operator)) {
          return (
            '(' +
            expression(node.left) +
            ' ' +
            emitOperator.get(node.operator) +
            ' ' +
            expression(node.right) +
            ')'
          );
        }
        break;
      case 'UnaryExpression':
        if (['!', '-', '+', '~'].includes(node.operator))
          return node.operator + '(' + expression(node.argument) + ')';
        break;
      case 'ArrowFunctionExpression':
        if (node.async) return unsupported(node);
        return (
          '[&](' +
          node.params.map((param) => 'auto ' + id(param)).join(', ') +
          ') ' +
          (node.expression
            ? '{ return ' + expression(node.body) + '; }'
            : '{ ' + node.body.body.flatMap(statement).join(' ') + ' }')
        );
      case 'AssignmentExpression':
        if (['=', '+=', '-='].includes(node.operator))
          return id(node.left) + ' ' + node.operator + ' ' + expression(node.right);
        break;
      case 'UpdateExpression':
        return node.prefix ? node.operator + id(node.argument) : id(node.argument) + node.operator;
    }
    return unsupported(node);
  }

  function printEffects(node) {
    if (!node || node.type === 'Identifier' || node.type === 'Literal') return [];
    if (node.type === 'BinaryExpression' && node.operator === '+') {
      return [...printEffects(node.left), ...printEffects(node.right)];
    }
    return ['auto const displayed_' + ++displayed + ' = ' + expression(node) + ';'];
  }

  function declaration(node, isConst) {
    const init = node.init;
    if (init?.type === 'CallExpression' && ['seq', 'sequence'].includes(init.callee.name)) {
      const values = elements(init.arguments[0]);
      if (
        !values.length ||
        init.arguments.length > 3 ||
        init.arguments.slice(1).some((arg) => !['Identifier', 'Literal'].includes(arg.type))
      )
        return unsupported(init);
      return 'int const ' + id(node.id) + '[] = {' + values.join(', ') + '};';
    }
    const target =
      node.id.type === 'ArrayPattern'
        ? '[' + node.id.elements.map(id).join(', ') + ']'
        : id(node.id);
    return (isConst ? 'auto const ' : 'auto ') + target + ' = ' + expression(init) + ';';
  }

  function statement(node) {
    switch (node.type) {
      case 'VariableDeclaration':
        return node.declarations.map((decl) => declaration(decl, node.kind === 'const'));
      case 'ExpressionStatement':
        if (node.expression.type === 'CallExpression' && node.expression.callee.name === 'print') {
          return node.expression.arguments.flatMap(printEffects);
        }
        return [expression(node.expression) + ';'];
      case 'ReturnStatement':
        return [node.argument ? 'return ' + expression(node.argument) + ';' : 'return;'];
      case 'IfStatement': {
        const block = (branch) =>
          branch?.type === 'BlockStatement'
            ? branch.body.flatMap(statement)
            : branch
              ? statement(branch)
              : [];
        const yes = block(node.consequent);
        const no = block(node.alternate);
        const sideEffects =
          node.test.type === 'CallExpression' && node.test.callee.name !== 'equal';
        if (!yes.length && !no.length && !sideEffects) return [];
        const condition = expression(node.test).replace(/^\((.*)\)$/, '$1');
        if (!yes.length && no.length) {
          return ['if (!(' + condition + ')) {', ...no.map((line) => '    ' + line), '}'];
        }
        return [
          'if (' + condition + ') {',
          ...yes.map((line) => '    ' + line),
          ...(no.length ? ['} else {', ...no.map((line) => '    ' + line)] : []),
          '}',
        ];
      }
      default:
        return unsupported(node);
    }
  }

  let partial = false;
  const lines = body.body.flatMap((node) => {
    try {
      return statement(node);
    } catch (error) {
      if (source === undefined) throw error;
      partial = true;
      return [
        '// TODO: adapt from TypeScript.',
        ...source
          .slice(node.start, node.end)
          .split('\n')
          .map((line) => '// ' + line.trim()),
      ];
    }
  });
  if (!called && source === undefined) {
    throw new Error('The example does not call the corresponding C++ algorithm.');
  }
  if (partial || !called) {
    lines.push('static_assert(false, "This generated example still needs adaptation");');
  }
  return 'void run() {\n' + lines.map((line) => '    ' + line).join('\n') + '\n}';
}

export function taoExamples(source) {
  const statements = parse(source, { ecmaVersion: 'latest' }).body;
  const typed = new Map();
  for (const node of statements) {
    const name = /^__(\w+)_typescript$/.exec(node.id?.name ?? '')?.[1];
    if (name) typed.set(name, null);
  }
  for (const node of statements) {
    const name = /^__(\w+)_usage$/.exec(node.id?.name ?? '')?.[1];
    if (typed.has(name)) typed.set(name, node.body);
  }
  return typed;
}
