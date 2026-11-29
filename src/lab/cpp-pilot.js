/*! EoP search examples: Copyright (c) 2009 Alexander Stepanov and Paul McJones. See Readme.md. */
import { instantiateSearch } from './cpp-runtime.js';
import find from './cpp/find.cpp';
import findExample from './cpp/find_demo.cpp';
import findBinary from './cpp/find.wasm';
import findNot from './cpp/find_not.cpp';
import findNotExample from './cpp/find_not_demo.cpp';
import findNotBinary from './cpp/find_not.wasm';
import findIf from './cpp/find_if.cpp';
import findIfExample from './cpp/find_if_demo.cpp';
import findIfBinary from './cpp/find_if.wasm';
import findIfNot from './cpp/find_if_not.cpp';
import findIfNotExample from './cpp/find_if_not_demo.cpp';
import findIfNotBinary from './cpp/find_if_not.wasm';

function searchExample(algorithm, example, binary) {
  return {
    algorithm,
    source: algorithm + '\n' + example,
    binary,
  };
}

const examples = new Map([
  ['find', searchExample(find, findExample, findBinary)],
  ['find_not', searchExample(findNot, findNotExample, findNotBinary)],
  ['find_if', searchExample(findIf, findIfExample, findIfBinary)],
  ['find_if_not', searchExample(findIfNot, findIfNotExample, findIfNotBinary)],
]);

export function sourceFor(name) {
  return examples.get(name)?.source;
}

export function signatureFor(name) {
  return examples.get(name)?.algorithm.split('\n')
    .find(line => line.startsWith(`I ${name}(`))?.replace(/\s*\{\s*$/, '');
}

export async function createSession(name, initialize, draw, es) {
  const example = examples.get(name);
  if (!example) throw new Error('Unknown C++ example: ' + name);
  return visualizeSession(await instantiateSearch(example.binary, 'even'), initialize, draw, es);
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
  function iteratorAt(index) {
    return Object.assign(Object.create(Object.getPrototypeOf(start)), start, { index });
  }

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
      properties.result = iteratorAt(index);
      properties.f = start;
    },
    compare(first, last) { operations.equal(iteratorAt(first), iteratorAt(last)); },
    read(index) { operations.source(iteratorAt(index)); },
    advance(index) { properties.f = operations.successor(iteratorAt(index)); },
    predicate(value, result, name = 'even') {
      operations.log_predicate_call_internal(name, value, Boolean(result));
    },
  };
  return { effects, scope };
}

export async function createBrowserSession(name, source, initialize, draw, workerUrl, es) {
  const worker = new Worker(workerUrl, { type: 'module' });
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

  return visualizeSession({
    async next() {
      const event = await request({ type: 'next' }, 4000);
      if (event.done) worker.terminate();
      return event;
    },
    async close() {
      worker.terminate();
    },
  }, initialize, draw, es);
}

function visualizeSession(runtime, initialize, draw, es) {
  const { effects, scope } = searchVisualization(initialize);
  let done = false;

  return {
    async next() {
      if (done) return { done: true };
      try {
        const event = await runtime.next();
        for (const [name, ...args] of event.effects) effects[name](...args);
        draw(scope);
        done = Boolean(event.done);
        if (!event.error) return { done: event.done, point: event.point, scope };
        const { name, message, post, line, point } = event.error;
        if (name === 'LabContractError') {
          const label = es ? (post ? 'Postcondición incumplida' : 'Precondición incumplida')
            : (post ? 'Postcondition failed' : 'Precondition failed');
          return {
            done: true,
            point,
            error: Object.assign(new Error(label + (es ? ' · línea ' : ' · line ') + line), { name }),
          };
        }
        return { done: true, error: new Error(message) };
      } catch (error) {
        done = true;
        await runtime.close();
        return { done: true, error };
      }
    },
    async close() {
      done = true;
      await runtime.close();
    },
  };
}
