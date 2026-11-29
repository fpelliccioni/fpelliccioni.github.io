import assert from 'node:assert/strict';
import test from 'node:test';
import { parse } from 'acorn';
import { taoExamples, translateRun } from '../scripts/eop-run-translation.mjs';

test('EoP demos use the TypeScript sample input and leave results in scope', () => {
  const source = `
function __count_if_typescript() { return ["", ""]; }
function __count_if_usage() {
    const d = seq([2, 3, 4, 7, 8], even);
    const result = count_if(...rng(d), even);
    print("matches: " + result);
}
function __legacy_usage() { print(1); }
`;
  const examples = taoExamples(source);
  assert.deepEqual([...examples.keys()], ['count_if']);
  const cpp = translateRun('count_if', examples.get('count_if'));
  assert.equal(
    cpp,
    [
      'void run() {',
      '    int const d[] = {2, 3, 4, 7, 8};',
      '    auto const result = count_if(begin(d), end(d), even);',
      '}',
    ].join('\n'),
  );
});

test('the translator reports a sequence model it cannot preserve', () => {
  const source =
    'function usage() { const d = seq([2, 3], "d", undefined, "stream"); return count_if(...rng(d), even); }';
  const body = parse(source, { ecmaVersion: 'latest' }).body[0].body;
  assert.throws(() => translateRun('count_if', body), /Unsupported TypeScript/);
});
