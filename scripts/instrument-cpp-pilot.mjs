// Insert probes using Clang's AST. Only the generated header is instrumented.
import { readFileSync } from 'node:fs';

const [sourcePath, astPath] = process.argv.slice(2);
const source = readFileSync(sourcePath, 'utf8');
const ast = JSON.parse(readFileSync(astPath, 'utf8'));
const body = ast.inner.find(node => node.kind === 'FunctionDecl')
  ?.inner.find(node => node.kind === 'CompoundStmt');
const [loop, result] = body?.inner ?? [];
if (body?.inner.length !== 2 || loop?.kind !== 'WhileStmt' ||
    loop.inner.length !== 2 || result?.kind !== 'ReturnStmt') {
  throw new Error('Expected find_if with one while loop followed by a return');
}
const [condition, advance] = loop.inner;

// Clang reports byte offsets. The browser highlights UTF-16 string offsets.
const bytes = Buffer.from(source);
const offset = byte => bytes.subarray(0, byte).toString('utf8').length;
const begin = node => offset(node.range.begin.offset);
const end = node => offset(node.range.end.offset + node.range.end.tokLen);
function afterSemicolon(node) {
  const semicolon = /^\s*;/.exec(source.slice(end(node)));
  if (!semicolon) throw new Error(`Expected a semicolon after ${node.kind}`);
  return end(node) + semicolon[0].length;
}
function checkpoint(start, stop) {
  return `::lab::checkpoint(${start}, ${stop})`;
}

const loopProbe = checkpoint(begin(loop), source.slice(0, begin(advance)).trimEnd().length);
const advanceProbe = checkpoint(begin(advance), afterSemicolon(advance));
const returnProbe = checkpoint(begin(result), afterSemicolon(result));
const edits = [
  [begin(condition), `(${loopProbe}, (`],
  [end(condition), '))'],
  [begin(advance), `{ ${advanceProbe}; `],
  [afterSemicolon(advance), ' }'],
  [begin(result), `${returnProbe}; `],
];

let generated = source;
for (const [position, text] of edits.reverse()) {
  generated = generated.slice(0, position) + text + generated.slice(position);
}
process.stdout.write(`#line 1 "${sourcePath}"\n${generated}`);
