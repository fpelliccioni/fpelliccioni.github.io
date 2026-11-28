import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

test('the C++ pilot suspends before reads and advances and cancels a paused run', async () => {
  const { source, createSession } = Function(
    fs.readFileSync('dist/assets/js/algorithms/cpp-pilot.js', 'utf8') + '\nreturn LabCppPilot;',
  )();
  assert.doesNotMatch(source, /lab::|checkpoint|visualizer/);
  assert.match(source, /while \(f != l && !p\(source\(f\)\)\)\s+f = successor\(f\);/);
  assert.match(source, /^void run\(\) \{$/m);
  assert.match(source, /auto const result = find_if\(f, l, even\);\n}\n$/);
  const trace = [];
  let drawing;
  const operations = {
    sequence_internal(data) { return data.properties; },
    begin() { return 0; },
    end(data) { return data.length; },
    equal(a, b) { trace.push(['compare', a, b]); },
    source(index) { trace.push(['read', index]); },
    successor(index) { trace.push(['advance', index]); return index + 1; },
    log_predicate_call_internal(...args) { trace.push(args); },
  };
  const open = () => createSession(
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
    const demo = await step('auto const even = [](int value) {\n        return value % 2 == 0;\n    };');
    assert.equal(demo.data.length, 5);
    assert.equal(demo.f, undefined);

    await step('auto const f = begin(data);');
    await step('auto const l = end(data);');
    await step('auto const result = find_if(f, l, even);');
    const condition = 'while (f != l && !p(source(f)))';
    const predicate = 'return value % 2 == 0;';
    const advance = 'f = successor(f);';

    await step(condition);
    assert.deepEqual(trace, []);
    assert.equal((await step(predicate)).value, 1);
    assert.deepEqual(trace, [['compare', 0, 5], ['read', 0]]);
    const first = await step(advance);
    assert.deepEqual(trace, [['compare', 0, 5], ['read', 0], ['even', 1, false]]);
    assert.equal(first.f, 0);
    assert.equal(first.value, undefined);

    assert.equal((await step(condition)).f, 1);
    assert.deepEqual(trace.at(-1), ['advance', 0]);
    assert.equal((await step(predicate)).value, 3);
    await step(advance);
    await step(condition);
    assert.equal((await step(predicate)).value, 8);
    assert.equal((await step('return f;')).f, 2);

    const finished = await session.next();
    assert.ifError(finished.error);
    assert.equal(finished.done, true);
    assert.equal(drawing.f, 0);
    assert.equal(drawing.result, 2);
    assert.deepEqual(trace.slice(4), [
      ['compare', 1, 5], ['read', 1], ['even', 3, false], ['advance', 1],
      ['compare', 2, 5], ['read', 2], ['even', 8, true],
    ]);
  } finally {
    await session.close();
  }
});
