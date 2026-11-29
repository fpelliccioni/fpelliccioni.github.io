/*! EoP examples: Copyright (c) 2009 Alexander Stepanov and Paul McJones. See Readme.md. */
import { instantiateCpp } from './cpp-runtime.js';
import { algorithmsFor, cppExamples, returnTypesFor } from './cpp-examples.js';
import { cppDebuggerSource, expandCppIncludes, hasCppIncludes } from './cpp-includes.js';
import draftIndex from './eop-drafts.json' with { type: 'json' };
import examples from 'cpp-example-assets';

export const draftNames = Object.keys(draftIndex);
export { hasCppIncludes };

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
  const parts = await Promise.all([name + '.cpp', example + '__run.cpp'].map(readDraft));
  return parts.map(part => part.trimEnd()).join('\n\n') + '\n';
}

export function expandDraftSource(name, source) {
  return expandCppIncludes(source, filename => {
    if (!Object.hasOwn(draftIndex, filename.slice(0, -4))) {
      throw new Error('Unknown @include file: ' + filename);
    }
    return readDraft(filename);
  }, name + '.cpp');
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
    retreat(position) { operations.predecessor(iteratorAt(...position)); },
    output(text) { operations.print(text); },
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

export async function createBrowserSession(name, source, initialize, draw, workerUrl, es, draft = false) {
  const sourceView = draft && hasCppIncludes(source) ? await expandDraftSource(name, source) : undefined;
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
    const response = await request({
      type: 'compile', name, source: sourceView?.expanded ?? source, draft,
      sourceView: sourceView && { original: sourceView.original, includes: sourceView.includes },
    }, 120000);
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
  }, initialize, draw, es, sourceView && cppDebuggerSource(sourceView));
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
          const point = event.point && (debugView?.project(event.point) ?? event.point);
          return { done: event.done, point, scope };
        }
        const { name, message, post } = event.error;
        if (name === 'LabContractError') {
          const label = es ? (post ? 'Postcondición incumplida' : 'Precondición incumplida')
            : (post ? 'Postcondition failed' : 'Precondition failed');
          const location = debugView?.project(event.error.point) ?? event.error.point;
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
