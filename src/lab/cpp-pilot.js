/*! EoP search examples: Copyright (c) 2009 Alexander Stepanov and Paul McJones. See Readme.md. */
import findIf from './cpp/find_if.cpp';
import findIfExample from './cpp/find_if_demo.cpp';
import findIfBinary from './cpp/find_if.wasm';
import findIfNot from './cpp/find_if_not.cpp';
import findIfNotExample from './cpp/find_if_not_demo.cpp';
import findIfNotBinary from './cpp/find_if_not.wasm';

function searchExample(algorithm, example, binary) {
  return {
    source: algorithm + '\n' + example,
    open: (initialize, draw) => createSearchSession(binary, initialize, draw),
  };
}

const examples = new Map([
  ['find_if', searchExample(findIf, findIfExample, findIfBinary)],
  ['find_if_not', searchExample(findIfNot, findIfNotExample, findIfNotBinary)],
]);

export function sourceFor(name) {
  return examples.get(name)?.source;
}

export function createSession(name, initialize, draw) {
  const example = examples.get(name);
  if (!example) throw new Error('Unknown C++ example: ' + name);
  return example.open(initialize, draw);
}

export function supported() {
  return typeof WebAssembly.Suspending === 'function' && typeof WebAssembly.promising === 'function';
}

async function createSearchSession(binary, initialize, draw) {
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
    predicate(value, result) {
      operations.log_predicate_call_internal('even', value, Boolean(result));
    },
  };
  const { instance } = await WebAssembly.instantiate(binary, { env: imports });
  const run = WebAssembly.promising(instance.exports.run_pilot);

  async function execute() {
    let error;
    try {
      await run();
      if (!closed) draw(scope);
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
