import { runClang } from './cpp-toolchain/bundle.js';
import { extractContracts, instrumentBrowserSource } from './cpp-browser-instrumentation.js';
import stdlib from './cpp/stdlib.hpp';
import visualizer from './cpp/visualizer.hpp';
import { instantiateSearch } from './cpp-runtime.js';

const flags = ['clang++', '--target=wasm32-unknown-unknown', '-std=c++26'];

async function clang(args, files, decodeOutput = false) {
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

async function compile(name, source) {
  const { code, contracts } = extractContracts(source, name);
  const headers = { 'stdlib.hpp': stdlib, 'visualizer.hpp': visualizer };
  const { stdout } = await clang(
    ['-include', 'stdlib.hpp', '-Xclang', '-ast-dump=json', '-fsyntax-only', 'editor.cpp'],
    { ...headers, 'editor.cpp': code },
    true,
  );
  const generated = instrumentBrowserSource(code, JSON.parse(stdout), name, contracts);
  const { output } = await clang([
    '-O0', '-g', '-nostdlib', '-fno-exceptions', '-include', 'stdlib.hpp',
    '-Wl,--no-entry,--export=run_pilot,--export-memory', 'editor.cpp', '-o', 'output.wasm',
  ], {
    ...headers,
    'editor.cpp': generated.code + '\nextern "C" void run_pilot() { run(); }\n',
  });
  return { binary: output['output.wasm'], predicate: generated.predicate };
}

let session;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'compile') {
      const { binary, predicate } = await compile(data.name, data.source);
      session = await instantiateSearch(binary, predicate);
      self.postMessage({ type: 'ready' });
    } else {
      self.postMessage({ type: 'step', ...await session.next() });
    }
  } catch (error) {
    self.postMessage({ done: true, effects: [], error: { message: error.message } });
  }
};
