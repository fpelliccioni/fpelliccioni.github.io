import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

test('the C++ pilot suspends before reads and advances and cancels a paused run', async () => {
  const { sourceFor, createSession } = Function(
    fs.readFileSync('dist/assets/js/algorithms/cpp-pilot.js', 'utf8') + '\nreturn LabCppPilot;',
  )();
  const source = sourceFor('find_if');
  assert.equal(sourceFor('unknown'), undefined);
  assert.doesNotMatch(source, /lab::|checkpoint|visualizer/);
  assert.match(source, /while \(f != l && !p\(source\(f\)\)\)\s+f = successor\(f\);/);
  assert.match(source, /^void run\(\) \{$/m);
  assert.match(source, /auto const result = find_if\(f, l, even\);\n}\n$/);
  const trace = [];
  let drawing;
  const operations = {
    sequence_internal(data) { return data.properties; },
    begin() { return { index: 0 }; },
    end(data) { return { index: data.length }; },
    equal(a, b) { trace.push(['compare', a.index, b.index]); },
    source(it) { trace.push(['read', it.index]); },
    successor(it) { trace.push(['advance', it.index]); return { index: it.index + 1 }; },
    log_predicate_call_internal(...args) { trace.push(args); },
  };
  const open = () => createSession(
    'find_if',
    (adapter) => {
      for (const [name, operation] of Object.entries(operations)) {
        adapter.setProperty(null, name, operation);
      }
    },
    scope => { drawing = { ...scope.properties }; },
  );

  const canceled = await open();
  await canceled.next();
  await canceled.close();
  assert.deepEqual(await canceled.next(), { done: true });
  assert.deepEqual(trace, []);

  const session = await open();
  try {
    async function step(expected) {
      const event = await session.next();
      assert.ifError(event.error);
      assert.equal(source.slice(event.point.start, event.point.end), expected);
      return event.scope.properties;
    }
    await step('int const data[] = {1, 3, 8, 5, 6};');
    const beforeRange = await step('auto const [f, l] = rng(data);');
    assert.equal(beforeRange.data.length, 5);
    assert.equal(beforeRange.f, undefined);
    const beforeCall = await step('auto const result = find_if(f, l, even);');
    assert.equal(beforeCall.f.index, 0);
    assert.equal(beforeCall.l.index, 5);
    const condition = 'while (f != l && !p(source(f)))';
    const advance = 'f = successor(f);';

    await step('I f = first;');
    await step(condition);
    assert.deepEqual(trace, []);
    const first = await step(advance);
    assert.deepEqual(trace, [['compare', 0, 5], ['read', 0], ['even', 1, false]]);
    assert.equal(first.f.index, 0);

    assert.equal((await step(condition)).f.index, 1);
    assert.deepEqual(trace.at(-1), ['advance', 0]);
    await step(advance);
    await step(condition);
    assert.equal((await step('return f;')).f.index, 2);

    const finished = await session.next();
    assert.ifError(finished.error);
    assert.equal(finished.done, true);
    assert.equal(drawing.f.index, 0);
    assert.equal(drawing.result.index, 2);
    assert.deepEqual(trace.slice(4), [
      ['compare', 1, 5], ['read', 1], ['even', 3, false], ['advance', 1],
      ['compare', 2, 5], ['read', 2], ['even', 8, true],
    ]);
  } finally {
    await session.close();
  }
});
