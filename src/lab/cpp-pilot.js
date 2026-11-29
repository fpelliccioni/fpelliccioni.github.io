/*! EoP examples: Copyright (c) 2009 Alexander Stepanov and Paul McJones. See Readme.md. */
import { instantiateCpp } from './cpp-runtime.js';
import { algorithmsFor, cppExamples, returnTypesFor } from './cpp-examples.js';
import { cppDebuggerSource, cppDraftSource, splitCppSource } from './cpp-includes.js';
import { decodeCppProgram, encodeCppProgram } from './cpp-program.js';
import draftIndex from './eop-drafts.json' with { type: 'json' };
import examples from 'cpp-example-assets';

const publishedPrograms = __EOP_COMPILED_PROGRAMS__;
export const draftNames = Object.keys(draftIndex);
export { splitCppSource };

export function draftNameFor(name) {
  const candidate = Object.hasOwn(examples, name) ? cppExamples[name].algorithmName ?? name : name;
  return Object.hasOwn(draftIndex, candidate) ? candidate : undefined;
}

async function readDraft(filename) {
  const response = await fetch('/assets/books/eop-drafts/' + filename + '?v=' + __EOP_DRAFT_ASSET_VERSION__);
  if (!response.ok) throw new Error('Could not load ' + filename);
  return response.text();
}

export async function draftSourceFor(name, example = name) {
  const [algorithm, run] = await Promise.all([readDraft(name + '.cpp'), readDraft(example + '__run.cpp')]);
  return cppDraftSource(algorithm, run);
}

export function publishedDraftProgram(example, source, debugDependencies) {
  const program = Object.hasOwn(publishedPrograms, example) ? publishedPrograms[example] : undefined;
  if (program?.source === source) return debugDependencies ? program.expanded : program.compact;
}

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
  const declaration = cppExamples[name].algorithmName ?? name;
  const signatures = returnTypesFor(name).map(type => `${type} ${declaration}(`);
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
    sequence(key, name, values, type = 'array') {
      let label = name || '_array';
      while (names.has(label) || label in Object.prototype) label += '_';
      names.add(label);
      const data = operations.sequence_internal(
        { properties: { ...values, length: values.length } }, label, undefined, type, false, false,
      );
      data.displayName = name;
      storage.set(key, { data, first: operations.begin(data) });
    },
    linkedValues(key, values) { storage.get(key).data.data = Array.from(values); },
    compare(first, last) { operations.equal(iteratorAt(...first), iteratorAt(...last)); },
    read(position) { operations.source(iteratorAt(...position)); },
    advance(position) { operations.successor(iteratorAt(...position)); },
    retreat(position) { operations.predecessor(iteratorAt(...position)); },
    output(text) { operations.print(text); },
    predicate(value, result, name) {
      operations.log_predicate_call_internal(name, value, Boolean(result));
    },
  };

  function applyScope(snapshot) {
    for (const key of Object.keys(properties)) delete properties[key];
    scope.reachable = [];
    if (!snapshot) return;

    for (const [key, values] of snapshot.storage) {
      const { data } = storage.get(key);
      data.data = Array.from(values);
    }
    scope.reachable = Array.from(snapshot.reachable, key => storage.get(key).data);
    for (const [name, kind, value, index] of snapshot.values) {
      if (kind === 'array') {
        const { data } = storage.get(value);
        data.displayName ||= name;
        properties[name] = data;
      }
      else if (kind === 'iterator') properties[name] = iteratorAt(value, index);
      else properties[name] = value;
    }
    for (const [name, key, index] of snapshot.capturedIterators) {
      if (!Object.hasOwn(properties, name)) properties[name] = iteratorAt(key, index);
    }
  }
  return { effects, scope, applyScope };
}

function openBrowserWorker(workerUrl, es) {
  const worker = new Worker(workerUrl, { type: 'module' });
  return {
    request(message, timeout, signal) {
      signal?.throwIfAborted();
      return new Promise((resolve, reject) => {
        function cleanup() {
          clearTimeout(timer);
          signal?.removeEventListener('abort', abort);
        }
        function abort() {
          cleanup();
          worker.terminate();
          reject(signal.reason);
        }
        const timer = setTimeout(() => {
          cleanup();
          worker.terminate();
          reject(new Error(es ? 'Se agotó el tiempo de ejecución del piloto C++.' : 'The C++ pilot timed out.'));
        }, timeout);
        signal?.addEventListener('abort', abort, { once: true });
        worker.onmessage = ({ data }) => { cleanup(); resolve(data); };
        worker.onerror = ({ message: error }) => { cleanup(); reject(new Error(error)); };
        worker.postMessage(message);
      });
    },
    close() { worker.terminate(); },
  };
}

async function browserCache(workerUrl, input) {
  // Only the published URL fingerprints the worker and its instrumentation.
  const version = new URL(workerUrl, location.href).pathname.match(/\.([a-f0-9]{12})\.js$/)?.[1];
  if (!version) return;
  try {
    if (!globalThis.caches || !globalThis.crypto?.subtle) return;
    const identity = JSON.stringify([version, __LAB_CPP_COMPILER_VERSION__, input]);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity));
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    const cache = await caches.open('lab-cpp-programs-v1');
    const key = '/assets/js/algorithms/cpp-cache/' + hash + '.wasm';
    const saved = await cache.match(key);
    return {
      program: saved && decodeCppProgram(await saved.arrayBuffer()),
      async save(program) {
        try {
          await cache.put(key, new Response(encodeCppProgram(program)));
          const entries = await cache.keys();
          await Promise.all(entries.slice(0, Math.max(0, entries.length - 24)).map(entry => cache.delete(entry)));
        } catch {
          // Compilation remains usable when local storage is unavailable.
        }
      },
    };
  } catch {
    return undefined;
  }
}

export async function compileBrowserProgram({ published, ...options }, workerUrl, es, signal, onCompile) {
  if (published) {
    try {
      const response = await fetch('/assets/books/eop-programs/' + published, { signal });
      const program = response.ok && decodeCppProgram(await response.arrayBuffer());
      if (program) return program;
    } catch {
      signal.throwIfAborted();
    }
  }
  const input = { type: 'compile', ...options, draftVersion: __EOP_DRAFT_ASSET_VERSION__ };
  signal.throwIfAborted();
  const cache = await browserCache(workerUrl, input);
  signal.throwIfAborted();
  if (cache?.program) return cache.program;

  onCompile?.();
  const worker = openBrowserWorker(workerUrl, es);
  let program;
  try {
    program = await worker.request(input, 120000, signal);
    if (program.error) throw new Error(program.error.message);
  } finally {
    worker.close();
  }
  signal.throwIfAborted();
  await cache?.save(program);
  return program;
}

export async function createBrowserSession({ binary, debugSource }, initialize, draw, workerUrl, es) {
  const { source, includes } = debugSource;
  const debugView = includes?.length ? cppDebuggerSource({ original: source, includes }) : { source };
  const worker = openBrowserWorker(workerUrl, es);
  try {
    const response = await worker.request({ type: 'start', binary }, 4000);
    if (response.error) throw new Error(response.error.message);
  } catch (error) {
    worker.close();
    throw error;
  }
  return visualizeSession({
    async next() {
      const event = await worker.request({ type: 'next' }, 4000);
      if (event.done) worker.close();
      return event;
    },
    async close() {
      worker.close();
    },
  }, initialize, draw, es, debugView);
}

function visualizeSession(runtime, initialize, draw, es, debugView) {
  const { effects, scope, applyScope } = cppVisualization(initialize);
  let done = false;

  return {
    source: debugView?.source,
    async next() {
      if (done) return { done: true };
      try {
        const event = await runtime.next();
        for (const [name, ...args] of event.effects) effects[name](...args);
        applyScope(event.scope);
        draw(scope);
        done = Boolean(event.done);
        if (!event.error) {
          const point = event.point && (debugView?.project?.(event.point) ?? event.point);
          return { done: event.done, point, scope };
        }
        const { name, message, post } = event.error;
        if (name === 'LabContractError') {
          const label = es ? (post ? 'Postcondición incumplida' : 'Precondición incumplida')
            : (post ? 'Postcondition failed' : 'Precondition failed');
          const location = debugView?.project?.(event.error.point) ?? event.error.point;
          const line = debugView && !location.filename
            ? debugView.source.slice(0, location.start).split('\n').length
            : event.error.line;
          return {
            done: true,
            point: location.filename ? undefined : location,
            error: Object.assign(new Error(label + ' · ' +
              (location.filename ?? ((es ? 'línea ' : 'line ') + line))), { name }),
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
