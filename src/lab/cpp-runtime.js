export async function instantiateCpp(binary, predicateName) {
  let effects = [];
  let sequencePointer;
  let contractDepth = 0;
  let publish;
  let pause;
  let running;
  let done = false;
  let closed = false;

  function report(event) {
    publish({ ...event, effects });
    effects = [];
  }

  function effect(name, ...args) {
    if (contractDepth === 0) effects.push([name, ...args]);
  }

  const decoder = new TextDecoder();
  const indexOf = pointer => (pointer - sequencePointer) / Int32Array.BYTES_PER_ELEMENT;

  const { instance } = await WebAssembly.instantiate(binary, { env: {
    checkpoint: new WebAssembly.Suspending((start, end) => {
      if (contractDepth) return;
      return new Promise((resolve, reject) => {
        pause = { resolve, reject };
        report({ point: { start, end } });
      });
    }),
    sequence(pointer, size) {
      if (contractDepth) return;
      sequencePointer = pointer;
      effect('sequence', new Int32Array(instance.exports.memory.buffer, pointer, size).slice());
    },
    begin_position: () => effect('begin_position'),
    end_position: () => effect('end_position'),
    result_at: pointer => effect('result_ready', indexOf(pointer)),
    result_boolean: value => effect('result_boolean', Boolean(value)),
    integer_variable(pointer, value) {
      if (contractDepth) return;
      const bytes = new Uint8Array(instance.exports.memory.buffer, pointer);
      effect('integer_variable', decoder.decode(bytes.subarray(0, bytes.indexOf(0))), value);
    },
    compare: (f, l) => effect('compare', indexOf(f), indexOf(l)),
    read: pointer => effect('read', indexOf(pointer)),
    advance: pointer => effect('advance', indexOf(pointer)),
    predicate: (value, result) => effect('predicate', value, result, predicateName),
    contract_begin: () => { ++contractDepth; },
    contract_end: () => { --contractDepth; },
    contract_failure(post, line, start, end) {
      throw Object.assign(new Error(), { name: 'LabContractError', post, line, point: { start, end } });
    },
  } });
  const run = WebAssembly.promising(instance.exports.run_pilot);

  async function execute() {
    let error;
    try {
      await run();
    } catch (cause) {
      if (!closed) {
        const { name, message, post, line, point } = cause;
        error = { name, message, post, line, point };
      }
    } finally {
      done = true;
      pause = undefined;
      report({ done, error });
    }
  }

  return {
    next() {
      if (done || closed) return Promise.resolve({ done: true, effects: [] });
      const event = new Promise(resolve => { publish = resolve; });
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
