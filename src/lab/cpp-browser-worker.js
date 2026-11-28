import { runClang } from './cpp-toolchain/bundle.js';
import { extractContracts, instrumentBrowserSource } from './cpp-browser-instrumentation.js';
import stdlib from './cpp/stdlib.hpp';
import visualizer from './cpp/visualizer.hpp';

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

let effects = [];
let advance;
let run;
let contractDepth = 0;
function publish(event) {
  self.postMessage({ ...event, effects });
  effects = [];
}

async function prepare({ binary, predicate }) {
  let sequencePointer;
  const effect = (name, ...args) => { if (contractDepth === 0) effects.push([name, ...args]); };
  const { instance } = await WebAssembly.instantiate(binary, { env: {
    checkpoint: new WebAssembly.Suspending((start, end) => {
      if (contractDepth) return;
      return new Promise(resolve => {
        advance = resolve;
        publish({ type: 'step', point: { start, end } });
      });
    }),
    sequence(pointer, size) {
      if (contractDepth === 0) sequencePointer = pointer;
      effect('sequence', Array.from(new Int32Array(instance.exports.memory.buffer, pointer, size)));
    },
    begin_position: () => effect('begin_position'),
    end_position: () => effect('end_position'),
    result_at: pointer => effect('result_ready', (pointer - sequencePointer) / Int32Array.BYTES_PER_ELEMENT),
    compare: () => effect('compare'),
    read: () => effect('read'),
    advance: () => effect('advance'),
    predicate: (value, result) => effect('predicate', value, result, predicate),
    contract_begin: () => { ++contractDepth; },
    contract_end: () => { --contractDepth; },
    contract_failure(post, line, start, end) {
      throw Object.assign(new Error(), { name: 'LabContractError', post, line, point: { start, end } });
    },
  } });
  run = WebAssembly.promising(instance.exports.run_pilot);
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'compile') {
      await prepare(await compile(data.name, data.source));
      publish({ type: 'ready' });
    } else if (advance) {
      const resume = advance;
      advance = undefined;
      resume();
    } else {
      await run();
      publish({ type: 'step', done: true });
    }
  } catch (error) {
    const { name, message, post, line, point } = error;
    publish({ type: data.type === 'compile' ? 'compileError' : 'step', done: true,
      error: { name, message, post, line, point } });
  }
};
