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

function searchVisualization(initialize) {
  const scope = { properties: Object.create(null) };
  const { properties } = scope;
  const operations = Object.create(null);
  initialize({
    getScope: () => scope,
    createNativeFunction: (fn) => fn,
    setProperty: (_scope, name, fn) => { operations[name] = fn; },
  });

  let start;
  const effects = {
    sequence(values) {
      properties.data = operations.sequence_internal(
        { properties: { ...values, length: values.length } }, 'data', undefined, 'array', false, false,
      );
    },
    begin_position() {
      start = operations.begin(properties.data, 'f');
      properties.f = start;
    },
    end_position() { properties.l = operations.end(properties.data, 'l'); },
    result_ready(index) {
      properties.result = index === undefined ? properties.f
        : Object.assign(Object.create(Object.getPrototypeOf(start)), start, { index });
      properties.f = start;
    },
    compare() { operations.equal(properties.f, properties.l); },
    read() { operations.source(properties.f); },
    advance() { properties.f = operations.successor(properties.f); },
    predicate(value, result, name = 'even') {
      operations.log_predicate_call_internal(name, value, Boolean(result));
    },
  };
  return { effects, scope };
}

export async function createBrowserSession(name, source, initialize, draw, workerUrl, es) {
  const worker = new Worker(workerUrl, { type: 'module' });
  let done = false;
  function request(message, timeout) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        worker.terminate();
        reject(new Error(es ? 'Se agotó el tiempo de ejecución del piloto C++.' : 'The C++ pilot timed out.'));
      }, timeout);
      worker.onmessage = ({ data }) => { clearTimeout(timer); resolve(data); };
      worker.onerror = ({ message: error }) => { clearTimeout(timer); reject(new Error(error)); };
      worker.postMessage(message);
    });
  }

  try {
    const response = await request({ type: 'compile', name, source }, 120000);
    if (response.error) throw new Error(response.error.message);
  } catch (error) {
    worker.terminate();
    throw error;
  }

  const { effects, scope } = searchVisualization(initialize);
  return {
    async next() {
      if (done) return { done: true };
      try {
        const event = await request({ type: 'next' }, 4000);
        for (const [name, ...args] of event.effects) effects[name](...args);
        draw(scope);
        if (event.done) {
          done = true;
          worker.terminate();
        }
        if (!event.error) return { done: event.done, point: event.point, scope };
        const { name, message, post, line, point } = event.error;
        if (name === 'LabContractError') {
          const label = es ? (post ? 'Postcondición incumplida' : 'Precondición incumplida')
            : (post ? 'Postcondition failed' : 'Precondition failed');
          return { done: true, point, error: Object.assign(
            new Error(label + (es ? ' · línea ' : ' · line ') + line), { name },
          ) };
        }
        return { done: true, error: new Error(message) };
      } catch (error) {
        done = true;
        worker.terminate();
        return { done: true, error };
      }
    },
    async close() {
      done = true;
      worker.terminate();
    },
  };
}

async function createSearchSession(binary, initialize, draw) {
  const { effects, scope } = searchVisualization(initialize);
  let publish;
  let pause;
  let running;
  let done = false;
  let closed = false;
  const imports = {
    checkpoint: new WebAssembly.Suspending((start, end) => {
      draw(scope);
      return new Promise((resolve, reject) => {
        pause = { resolve, reject };
        publish({ point: { start, end }, scope });
      });
    }),
    ...effects,
    sequence(pointer, size) {
      effects.sequence(new Int32Array(instance.exports.memory.buffer, pointer, size));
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
