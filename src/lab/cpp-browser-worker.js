import { createCppCompiler } from './cpp-browser-compiler.js';
import prelude from './cpp/prelude.hpp';
import stdlib from './cpp/stdlib.hpp';
import visualizer from './cpp/visualizer.hpp';
import { instantiateCpp } from './cpp-runtime.js';

let session;

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'compile') {
      const { runClang } = await import('./cpp-toolchain/bundle.js');
      const compile = createCppCompiler(runClang, {
        'prelude.hpp': prelude, 'stdlib.hpp': stdlib, 'visualizer.hpp': visualizer,
      }, async (filename, draftVersion) => {
        const response = await fetch('/assets/books/eop-drafts/' + filename + '?v=' + draftVersion);
        if (!response.ok) throw new Error('Could not load ' + filename);
        return response.text();
      });
      const program = await compile(data);
      self.postMessage(program, [program.binary.buffer]);
    } else if (data.type === 'start') {
      session = await instantiateCpp(data.binary);
      self.postMessage({ type: 'ready' });
    } else {
      self.postMessage({ type: 'step', ...await session.next() });
    }
  } catch (error) {
    self.postMessage({ done: true, effects: [], error: { message: error.message } });
  }
};
