// Insert probes using Clang's AST. Only the generated headers are instrumented.
import { readFileSync } from 'node:fs';

const [sourcePath, astPath, algorithmPath] = process.argv.slice(2);
const source = readFileSync(sourcePath, 'utf8');
const ast = JSON.parse(readFileSync(astPath, 'utf8'));
const declaration = ast.kind === 'FunctionTemplateDecl'
  ? ast.inner.find(node => node.kind === 'FunctionDecl')
  : ast;
const body = declaration.inner.find(node => node.kind === 'CompoundStmt');
const displayOffset = algorithmPath ? readFileSync(algorithmPath, 'utf8').length + 1 : 0;

// Clang reports byte offsets. The browser highlights UTF-16 string offsets.
const bytes = Buffer.from(source);
const offset = byte => bytes.subarray(0, byte).toString('utf8').length;
const begin = node => offset(node.range.begin.offset);
const end = node => offset(node.range.end.offset + node.range.end.tokLen);
function afterSemicolon(node) {
  const stop = end(node);
  if (source[stop - 1] === ';') return stop;
  const semicolon = /^\s*;/.exec(source.slice(stop));
  if (!semicolon) throw new Error(`Expected a semicolon after ${node.kind}`);
  return stop + semicolon[0].length;
}
const checkpoint = (start, stop) =>
  `::lab::checkpoint(${displayOffset + start}, ${displayOffset + stop})`;

function algorithmProbes(statements) {
  const [loop, result] = statements;
  if (statements.length !== 2 || loop?.kind !== 'WhileStmt' ||
      loop.inner.length !== 2 || result?.kind !== 'ReturnStmt') {
    throw new Error('Expected find_if with one while loop followed by a return');
  }
  const [condition, advance] = loop.inner;
  const loopProbe = checkpoint(begin(loop), source.slice(0, begin(advance)).trimEnd().length);
  return [
    [begin(condition), `(${loopProbe}, (`],
    [end(condition), '))'],
    [begin(advance), `{ ${checkpoint(begin(advance), afterSemicolon(advance))}; `],
    [afterSemicolon(advance), ' }'],
    [begin(result), `${checkpoint(begin(result), afterSemicolon(result))}; `],
  ];
}

function demoProbes(statements) {
  const data = statements.find(node => node.inner?.[0]?.name === 'data');
  const predicate = statements.find(node => node.inner?.[0]?.name === 'even');
  const result = statements.find(node => node.inner?.[0]?.name === 'result');
  let lambda = predicate?.inner[0]?.inner[0];
  while (lambda?.kind === 'ImplicitCastExpr') lambda = lambda.inner[0];
  const predicateBody = lambda?.inner?.find(node => node.kind === 'CompoundStmt');
  if (!data || !result || lambda?.kind !== 'LambdaExpr' || !predicateBody) {
    throw new Error('Expected the demo array, even lambda, and result');
  }
  return [
    ...[...statements, ...predicateBody.inner].map(node =>
      [begin(node), `${checkpoint(begin(node), afterSemicolon(node))}; `]),
    [afterSemicolon(data), ' ::lab::register_sequence(data);'],
    [afterSemicolon(result), ' ::lab::result_ready();'],
    [begin(lambda), '::lab::observe('],
    [end(lambda), ')'],
  ];
}

const edits = algorithmPath ? demoProbes(body.inner) : algorithmProbes(body.inner);
let generated = source;
for (const [position, text] of edits.sort((a, b) => b[0] - a[0])) {
  generated = generated.slice(0, position) + text + generated.slice(position);
}
process.stdout.write(`#line 1 "${sourcePath}"\n${generated}`);
