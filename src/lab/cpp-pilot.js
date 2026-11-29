/*! EoP examples: Copyright (c) 2009 Alexander Stepanov and Paul McJones. See Readme.md. */
import { instantiateCpp } from './cpp-runtime.js';
import { algorithmsFor, returnTypesFor } from './cpp-examples.js';
import find from './cpp/find.cpp';
import findDemo from './cpp/find_demo.cpp';
import findBinary from './cpp/find.wasm';
import findNot from './cpp/find_not.cpp';
import findNotDemo from './cpp/find_not_demo.cpp';
import findNotBinary from './cpp/find_not.wasm';
import findIf from './cpp/find_if.cpp';
import findIfDemo from './cpp/find_if_demo.cpp';
import findIfBinary from './cpp/find_if.wasm';
import findIfNot from './cpp/find_if_not.cpp';
import findIfNotDemo from './cpp/find_if_not_demo.cpp';
import findIfNotBinary from './cpp/find_if_not.wasm';
import all from './cpp/all.cpp';
import allDemo from './cpp/all_demo.cpp';
import allBinary from './cpp/all.wasm';
import none from './cpp/none.cpp';
import noneDemo from './cpp/none_demo.cpp';
import noneBinary from './cpp/none.wasm';
import notAll from './cpp/not_all.cpp';
import notAllDemo from './cpp/not_all_demo.cpp';
import notAllBinary from './cpp/not_all.wasm';
import some from './cpp/some.cpp';
import someDemo from './cpp/some_demo.cpp';
import someBinary from './cpp/some.wasm';
import forEach from './cpp/for_each.cpp';
import forEachDemo from './cpp/for_each_demo.cpp';
import forEachBinary from './cpp/for_each.wasm';
import countIf from './cpp/count_if.cpp';
import countIfDemo from './cpp/count_if_demo.cpp';
import countIfBinary from './cpp/count_if.wasm';
import countIfNot from './cpp/count_if_not.cpp';
import countIfNotDemo from './cpp/count_if_not_demo.cpp';
import countIfNotBinary from './cpp/count_if_not.wasm';
import countIfForEach from './cpp/count_if_for_each.cpp';
import countIfForEachDemo from './cpp/count_if_for_each_demo.cpp';
import countIfForEachBinary from './cpp/count_if_for_each.wasm';
import countIfN from './cpp/count_if_n.cpp';
import countIfNDemo from './cpp/count_if_n_demo.cpp';
import countIfNBinary from './cpp/count_if_n.wasm';
import countIfNotN from './cpp/count_if_not_n.cpp';
import countIfNotNDemo from './cpp/count_if_not_n_demo.cpp';
import countIfNotNBinary from './cpp/count_if_not_n.wasm';
import findIfN from './cpp/find_if_n.cpp';
import findIfNDemo from './cpp/find_if_n_demo.cpp';
import findIfNBinary from './cpp/find_if_n.wasm';
import findIfNotN from './cpp/find_if_not_n.cpp';
import findIfNotNDemo from './cpp/find_if_not_n_demo.cpp';
import findIfNotNBinary from './cpp/find_if_not_n.wasm';
import findN from './cpp/find_n.cpp';
import findNDemo from './cpp/find_n_demo.cpp';
import findNBinary from './cpp/find_n.wasm';
import findNotN from './cpp/find_not_n.cpp';
import findNotNDemo from './cpp/find_not_n_demo.cpp';
import findNotNBinary from './cpp/find_not_n.wasm';
import allN from './cpp/all_n.cpp';
import allNDemo from './cpp/all_n_demo.cpp';
import allNBinary from './cpp/all_n.wasm';
import noneN from './cpp/none_n.cpp';
import noneNDemo from './cpp/none_n_demo.cpp';
import noneNBinary from './cpp/none_n.wasm';
import someN from './cpp/some_n.cpp';
import someNDemo from './cpp/some_n_demo.cpp';
import someNBinary from './cpp/some_n.wasm';
import notAllN from './cpp/not_all_n.cpp';
import notAllNDemo from './cpp/not_all_n_demo.cpp';
import notAllNBinary from './cpp/not_all_n.wasm';

const examples = {
  find: { algorithm: find, demo: findDemo, binary: findBinary },
  find_not: { algorithm: findNot, demo: findNotDemo, binary: findNotBinary },
  find_if: { algorithm: findIf, demo: findIfDemo, binary: findIfBinary },
  find_if_not: { algorithm: findIfNot, demo: findIfNotDemo, binary: findIfNotBinary },
  all: { algorithm: all, demo: allDemo, binary: allBinary },
  none: { algorithm: none, demo: noneDemo, binary: noneBinary },
  not_all: { algorithm: notAll, demo: notAllDemo, binary: notAllBinary },
  some: { algorithm: some, demo: someDemo, binary: someBinary },
  for_each: { algorithm: forEach, demo: forEachDemo, binary: forEachBinary },
  count_if: { algorithm: countIf, demo: countIfDemo, binary: countIfBinary },
  count_if_not: { algorithm: countIfNot, demo: countIfNotDemo, binary: countIfNotBinary },
  count_if_for_each: { algorithm: countIfForEach, demo: countIfForEachDemo, binary: countIfForEachBinary },
  count_if_n: { algorithm: countIfN, demo: countIfNDemo, binary: countIfNBinary },
  count_if_not_n: { algorithm: countIfNotN, demo: countIfNotNDemo, binary: countIfNotNBinary },
  find_if_n: { algorithm: findIfN, demo: findIfNDemo, binary: findIfNBinary },
  find_if_not_n: { algorithm: findIfNotN, demo: findIfNotNDemo, binary: findIfNotNBinary },
  find_n: { algorithm: findN, demo: findNDemo, binary: findNBinary },
  find_not_n: { algorithm: findNotN, demo: findNotNDemo, binary: findNotNBinary },
  all_n: { algorithm: allN, demo: allNDemo, binary: allNBinary },
  none_n: { algorithm: noneN, demo: noneNDemo, binary: noneNBinary },
  some_n: { algorithm: someN, demo: someNDemo, binary: someNBinary },
  not_all_n: { algorithm: notAllN, demo: notAllNDemo, binary: notAllNBinary },
};

export function sourceFor(name) {
  if (!Object.hasOwn(examples, name)) return;
  return [...algorithmsFor(name).map(algorithm => examples[algorithm].algorithm), examples[name].demo].join('\n');
}

export function entryOffset(name) {
  return algorithmsFor(name).slice(0, -1)
    .reduce((length, dependency) => length + examples[dependency].algorithm.length + 1, 0);
}

export function signatureFor(name) {
  if (!Object.hasOwn(examples, name)) return;
  const signatures = returnTypesFor(name).map(type => `${type} ${name}(`);
  return examples[name].algorithm.split('\n')
    .filter(line => signatures.some(prefix => line.startsWith(prefix)))
    .map(line => line.replace(/\s*\{\s*$/, ''))
    .join('\n');
}

export async function createSession(name, initialize, draw, es) {
  if (!Object.hasOwn(examples, name)) throw new Error('Unknown C++ example: ' + name);
  const example = examples[name];
  return visualizeSession(await instantiateCpp(example.binary), initialize, draw, es);
}

export function supported() {
  return typeof WebAssembly.Suspending === 'function' && typeof WebAssembly.promising === 'function';
}

function cppVisualization(initialize) {
  const scope = { properties: Object.create(null), lexical: true };
  const { properties } = scope;
  const operations = Object.create(null);
  initialize({
    getScope: () => scope,
    createNativeFunction: (fn) => fn,
    setProperty: (_scope, name, fn) => { operations[name] = fn; },
  });

  const storage = new Map();
  const names = new Set();
  function iteratorAt(key, index) {
    const first = storage.get(key).first;
    return Object.assign(Object.create(Object.getPrototypeOf(first)), first, { index });
  }

  const effects = {
    sequence(key, name, values) {
      let label = name || '_array';
      while (names.has(label) || label in Object.prototype) label += '_';
      names.add(label);
      const data = operations.sequence_internal(
        { properties: { ...values, length: values.length } }, label, undefined, 'array', false, false,
      );
      data.displayName = name;
      storage.set(key, { data, first: operations.begin(data) });
    },
    compare(first, last) { operations.equal(iteratorAt(...first), iteratorAt(...last)); },
    read(position) { operations.source(iteratorAt(...position)); },
    advance(position) { operations.successor(iteratorAt(...position)); },
    predicate(value, result, name) {
      operations.log_predicate_call_internal(name, value, Boolean(result));
    },
  };

  function applyScope(snapshot) {
    for (const key of Object.keys(properties)) delete properties[key];
    if (!snapshot) return;

    for (const [key, values] of snapshot.storage) {
      const { data } = storage.get(key);
      data.data = Array.from(values);
    }
    for (const [name, kind, value, index] of snapshot.values) {
      if (kind === 'array') properties[name] = storage.get(value).data;
      else if (kind === 'iterator') properties[name] = iteratorAt(value, index);
      else properties[name] = value;
    }
  }
  return { effects, scope, applyScope };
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
  const { effects, scope, applyScope } = cppVisualization(initialize);
  let done = false;

  return {
    async next() {
      if (done) return { done: true };
      try {
        const event = await runtime.next();
        for (const [name, ...args] of event.effects) effects[name](...args);
        applyScope(event.scope);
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
