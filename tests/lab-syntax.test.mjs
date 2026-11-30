import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';
import { highlight } from '../src/lab/syntax.js';

test('C++ highlighting distinguishes requirements, template types, contracts, and calls', () => {
  const source = `template <typename I, typename P>
    requires Readable<I> && UnaryPredicate<P, ValueType<I>>
bool all(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return l == find_if_not(f, l, p);
}`;
  const start = source.indexOf('return');
  const end = source.indexOf(';') + 1;
  const $ = load('<code>' + highlight(source, 'cpp', { start, end }) + '</code>');
  assert.equal($('code').text(), source);
  assert.ok($('.keyword').toArray().some(node => $(node).text() === 'requires'));
  assert.ok($('.type-name').toArray().some(node => $(node).text() === 'Readable'));
  assert.ok($('.template-parameter').toArray().filter(node => $(node).text() === 'I').length > 1);
  assert.equal($('.contract').text(), 'pre');
  assert.equal($('mark').text(), source.slice(start, end));
  assert.equal($('mark .function').text(), 'find_if_not');
  assert.equal($('mark .operator').text(), '==');
});

test('TypeScript highlighting preserves comments, strings, and partial checkpoints', () => {
  const source = `function all<T>(f: Iter<T>): boolean {
    pre(() => valid(f));
    print("<div> & data");
    // pre(() => false)
    return true;
}`;
  const start = source.indexOf('data') + 1;
  const $ = load('<code>' + highlight(source, 'typescript', { start, end: start + 2 }) + '</code>');
  assert.equal($('code').text(), source);
  assert.equal($('code div').length, 0);
  assert.equal($('.type-name').text(), 'Iter');
  assert.equal($('.builtin').text(), 'boolean');
  assert.equal($('.contract').text(), 'pre');
  assert.equal($('.comment').text(), '// pre(() => false)');
  assert.equal($('mark .string').text(), 'at');
});
