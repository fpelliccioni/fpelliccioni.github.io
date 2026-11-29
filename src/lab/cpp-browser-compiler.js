import { extractContracts, instrumentBrowserSource } from './cpp-browser-instrumentation.js';
import { cppColumnOffset, cppDependencyResolver } from './cpp-dependencies.js';
import { plainCppOffset, projectCppRange } from './cpp-includes.js';
import draftIndex from './eop-drafts.json' with { type: 'json' };

const flags = ['clang++', '--target=wasm32-wasip1', '-std=c++26', '-fno-exceptions'];

async function clang(runClang, args, files, decodeOutput = false) {
  let stdout = '';
  let stderr = '';
  const out = new TextDecoder();
  const err = new TextDecoder();
  try {
    const output = await runClang([...flags, ...args], files, {
      stdout: bytes => { if (bytes && decodeOutput) stdout += out.decode(bytes, { stream: true }); },
      stderr: bytes => { if (bytes) stderr += err.decode(bytes, { stream: true }); },
    });
    return { output, stdout: stdout + out.decode() };
  } catch (error) {
    const failure = new Error((stderr + err.decode()).trim() || error.message);
    if (decodeOutput && stdout) {
      try { failure.ast = JSON.parse(stdout + out.decode()); } catch {}
    }
    throw failure;
  }
}

export function createCppCompiler(runClang, headers, readDependency) {
  const invoke = (args, files, decodeOutput) => clang(runClang, args, files, decodeOutput);
  let precompiledHeader;
  return async function compile({ name, source, draft, hints, debugDependencies, draftVersion }) {
    const dependencies = cppDependencyResolver(source, filename => readDependency(filename, draftVersion), (algorithm, hint) =>
      Object.hasOwn(draftIndex, algorithm) ? hint ?? algorithm + '.cpp' : undefined, hints);
    // Keep the headers' serialized declarations out of the editor's JSON AST dump.
    precompiledHeader ??= invoke(['-x', 'c++-header', 'prelude.hpp', '-o', 'prelude.pch'], headers);
    const { output: pch } = await precompiledHeader;
    for (;;) {
      const view = dependencies.build();
      const projection = debugDependencies
        ? { original: view.expanded, insertions: view.insertions }
        : view;
      const instrumentDependencies = draft || view.includes.length > 0;
      try {
        const { code, contracts } = extractContracts(view.code, name, instrumentDependencies);
        const { stdout } = await invoke(
          ['-include-pch', 'prelude.pch', '-Xclang', '-ast-dump=json', '-fsyntax-only', 'editor.cpp'],
          { ...headers, ...pch, 'editor.cpp': code },
          true,
        );
        const generated = instrumentBrowserSource(
          code, JSON.parse(stdout), name, contracts, instrumentDependencies, projection,
        );
        const { output } = await invoke([
          '-O0', '-g', '-fno-math-errno', '-include', 'prelude.hpp', '-mexec-model=reactor',
          '-Wl,--export=run_pilot,--export-memory', 'editor.cpp', '-o', 'output.wasm',
        ], {
          ...headers,
          'editor.cpp': generated.code + '\nextern "C" void run_pilot() { run(); }\n',
        });
        const debugSource = debugDependencies
          ? { source: view.expanded }
          : { source: view.original, includes: view.includes };
        return { binary: output['output.wasm'], debugSource };
      } catch (error) {
        if (!await dependencies.resolve(error, view)) {
          throw new Error(describeError(error, view.code, view));
        }
      }
    }
  };
}

function describeError(error, source, view) {
  const lines = view ? source.split('\n') : [];
  return error.message.replace(/^editor\.cpp:[ \t]*(?:(\d+):(\d+):)?/gm, (_location, line, column) => {
    if (!line) return '';
    if (!view || Number(line) > lines.length) return `${line}:${column}:`;
    const offset = lines.slice(0, Number(line) - 1).join('\n').length +
      (Number(line) > 1 ? 1 : 0) + cppColumnOffset(lines[Number(line) - 1], Number(column));
    const point = projectCppRange(view, offset, offset);
    const preceding = view.original.slice(0, point.start).split('\n');
    if (point.hidden) {
      const sourceOffset = plainCppOffset(view, offset);
      const included = view.includes.find(include => sourceOffset >= include.start && sourceOffset < include.end);
      return `${point.filename}:${Number(line) - included.line + 1}:${column}:`;
    }
    return `${preceding.length - view.includes.length}:${preceding.at(-1).length + 1}:`;
  });
}
