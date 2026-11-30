import assert from 'node:assert/strict';
import test from 'node:test';
import { cppDebuggerSource, expandCppIncludes, hasCppIncludes, projectCppRange } from '../src/lab/cpp-includes.js';
import { cppDependencyResolver } from '../src/lab/cpp-dependencies.js';

test('C++ includes expand once and project checkpoints into the main source', async () => {
  const source =
    '@include first.cpp\n#include <cstddef>\n@include second.cpp\nint main_value = 3;\n';
  const files = {
    'first.cpp': '@include second.cpp\nint first = 1;\n',
    'second.cpp': 'int second = 2;\n',
  };
  const view = await expandCppIncludes(source, (name) => files[name], 'main.cpp');
  assert.equal(view.expanded.match(/int second/g).length, 1);
  assert.doesNotMatch(view.expanded, /@include/);
  assert.match(view.expanded, /^int second = 2;\nint first = 1;/);
  const start = view.expanded.indexOf('int main_value');
  assert.deepEqual(projectCppRange(view, start, start + 3), {
    start: source.indexOf('int main_value'),
    end: source.indexOf('int main_value') + 3,
    hidden: false,
  });
  const dependency = view.expanded.indexOf('int second');
  assert.deepEqual(projectCppRange(view, dependency, dependency + 3), {
    start: 0,
    end: '@include first.cpp'.length,
    hidden: true,
    filename: 'first.cpp',
  });
  const debuggerView = cppDebuggerSource(view);
  assert.equal(debuggerView.source, '#include <cstddef>\nint main_value = 3;\n');
  assert.deepEqual(debuggerView.project(projectCppRange(view, start, start + 3)), {
    start: debuggerView.source.indexOf('int main_value'),
    end: debuggerView.source.indexOf('int main_value') + 3,
  });
  assert.deepEqual(debuggerView.project(projectCppRange(view, dependency, dependency + 3)), {
    filename: 'first.cpp',
  });
});

test('C++ include directives ignore comments and literals and reject cycles', async () => {
  assert.equal(
    hasCppIncludes('/*\n@include ignored.cpp\n*/\nauto t = R"(\n@include raw.cpp\n)";'),
    false,
  );
  await assert.rejects(
    expandCppIncludes('@include first.cpp', () => '@include main.cpp', 'main.cpp'),
    /Circular @include: main\.cpp → first\.cpp → main\.cpp/,
  );
  await assert.rejects(
    expandCppIncludes('@include ../x.cpp', () => ''),
    /Invalid directive/,
  );
  await assert.rejects(
    expandCppIncludes('@include all__run.cpp', () => ''),
    /Invalid directive/,
  );
});

test('C++ resolves a missing overload from an explicit book dependency', async () => {
  const source = 'void run() { distance(0, 3, next); }';
  const read = (filename) => {
    assert.equal(filename, 'distance.cpp');
    return 'template <typename T, typename F> int distance(T x, T y, F f);';
  };
  const lookup = (name, hint) => hint ?? name + '.cpp';
  const error = new Error("editor.cpp:1:14: error: no matching function for call to 'distance'");
  const unhinted = cppDependencyResolver(source, read, lookup);
  assert.equal(await unhinted.resolve(error, unhinted.build()), false);

  const hinted = cppDependencyResolver(source, read, lookup, ['distance.cpp']);
  assert.equal(await hinted.resolve(error, hinted.build()), true);
  const expanded = hinted.build();
  assert.equal(expanded.includes.length, 1);
  assert.match(expanded.code, /int distance\([^]*void run/);
});
