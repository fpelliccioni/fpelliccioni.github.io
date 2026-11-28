/*! find_if: Copyright (c) 2009 Alexander Stepanov and Paul McJones. See Readme.md. */
import algorithm from './cpp/find_if.cpp';
import example from './cpp/find_if_demo.cpp';
import binary from './cpp/find_if.wasm';

export const source = algorithm + '\n' + example;

export function supported() {
  return typeof WebAssembly.Suspending === 'function' && typeof WebAssembly.promising === 'function';
}

export async function createSession(initialize, draw, indexLabel) {
  const scope = { properties: Object.create(null) };
  const { properties } = scope;
  const operations = Object.create(null);
  initialize({
    getScope: () => scope,
    createNativeFunction: (fn) => fn,
    setProperty: (_scope, name, fn) => { operations[name] = fn; },
  });

  let publish;
  let pause;
  let running;
  let done = false;
  let closed = false;
  let start;
  const imports = {
    checkpoint: new WebAssembly.Suspending((start, end) => {
      draw(scope);
      return new Promise((resolve, reject) => {
        pause = { resolve, reject };
        publish({ point: { start, end }, scope });
      });
    }),
    sequence(pointer, size) {
      const values = new Int32Array(instance.exports.memory.buffer, pointer, size);
      properties.data = operations.sequence_internal(
        { properties: { ...values, length: size } }, 'data', undefined, 'array', false, false,
      );
    },
    begin_position() {
      start = operations.begin(properties.data, 'f');
      properties.f = start;
    },
    end_position() { properties.l = operations.end(properties.data, 'l'); },
    result_ready() {
      properties.result = properties.f;
      properties.f = start;
    },
    compare() { operations.equal(properties.f, properties.l); },
    read() { operations.source(properties.f); },
    advance() { properties.f = operations.successor(properties.f); },
    predicate_argument(value) { properties.value = value; },
    predicate(value, result) {
      delete properties.value;
      operations.log_predicate_call_internal('even', value, Boolean(result));
    },
    output(index) { operations.print(indexLabel + index); },
  };
  const { instance } = await WebAssembly.instantiate(binary, { env: imports });
  const run = WebAssembly.promising(instance.exports.run);

  async function execute() {
    let error;
    try {
      await run();
    } catch (cause) {
      if (!closed) error = cause;
    } finally {
      done = true;
      pause = undefined;
      publish({ done, error });
    }
  }

  return {
    next() {
      if (done || closed) return Promise.resolve({ done: true });
      const event = new Promise((resolve) => { publish = resolve; });
      if (!running) running = execute();
      else pause.resolve();
      return event;
    },
    async close() {
      closed = true;
      pause?.reject(new Error('Session closed'));
      await running;
    },
  };
}
