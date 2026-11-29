import { extractContracts, instrumentBrowserSource } from './cpp-browser-instrumentation.js';
import { projectCppRange } from './cpp-includes.js';
import prelude from './cpp/prelude.hpp';
import stdlib from './cpp/stdlib.hpp';
import visualizer from './cpp/visualizer.hpp';
import { instantiateCpp } from './cpp-runtime.js';

const flags = ['clang++', '--target=wasm32-wasip1', '-std=c++26', '-fno-exceptions'];

async function clang(args, files, decodeOutput = false) {
  const { runClang } = await import('./cpp-toolchain/bundle.js');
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
    throw new Error((stderr + err.decode()).trim() || error.message);
  }
}

async function compile(name, source, draft = false, sourceView) {
  const { code, contracts } = extractContracts(source, name, draft);
  const headers = { 'prelude.hpp': prelude, 'stdlib.hpp': stdlib, 'visualizer.hpp': visualizer };
  // Keep the headers' serialized declarations out of the editor's JSON AST dump.
  const { output: pch } = await clang(['-x', 'c++-header', 'prelude.hpp', '-o', 'prelude.pch'], headers);
  const { stdout } = await clang(
    ['-include-pch', 'prelude.pch', '-Xclang', '-ast-dump=json', '-fsyntax-only', 'editor.cpp'],
    { ...headers, ...pch, 'editor.cpp': code },
    true,
  );
  const generated = instrumentBrowserSource(code, JSON.parse(stdout), name, contracts, draft, sourceView);
  const { output } = await clang([
    '-O0', '-g', '-fno-math-errno', '-include', 'prelude.hpp', '-mexec-model=reactor',
    '-Wl,--export=run_pilot,--export-memory', 'editor.cpp', '-o', 'output.wasm',
  ], {
    ...headers,
    'editor.cpp': generated.code + '\nextern "C" void run_pilot() { run(); }\n',
  });
  return output['output.wasm'];
}

let session;

function describeError(error, source, view) {
  const lines = view ? source.split('\n') : [];
  return error.message.replace(/^editor\.cpp:[ \t]*(?:(\d+):(\d+):)?/gm, (_location, line, column) => {
    if (!line) return '';
    if (!view || Number(line) > lines.length) return `${line}:${column}:`;
    const offset = lines.slice(0, Number(line) - 1).join('\n').length +
      (Number(line) > 1 ? 1 : 0) + Number(column) - 1;
    const point = projectCppRange(view, offset, offset);
    const preceding = view.original.slice(0, point.start).split('\n');
    const include = point.hidden ? point.filename + ' (@include):' : '';
    return `${include}${preceding.length}:${preceding.at(-1).length + 1}:`;
  });
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'compile') {
      const binary = await compile(data.name, data.source, data.draft, data.sourceView);
      self.postMessage({ type: 'compiled', binary }, [binary.buffer]);
    } else if (data.type === 'start') {
      session = await instantiateCpp(data.binary);
      self.postMessage({ type: 'ready' });
    } else {
      self.postMessage({ type: 'step', ...await session.next() });
    }
  } catch (error) {
    self.postMessage({ done: true, effects: [], error: { message: describeError(error, data.source, data.sourceView) } });
  }
};
