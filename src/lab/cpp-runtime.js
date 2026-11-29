export async function instantiateCpp(binary) {
  let effects = [];
  let scope;
  const registeredStorage = new Set();
  let contractDepth = 0;
  let publish;
  let pause;
  let running;
  let done = false;
  let closed = false;

  function report(event) {
    publish({ ...event, effects, scope });
    effects = [];
  }

  function effect(name, ...args) {
    if (contractDepth === 0) effects.push([name, ...args]);
  }

  const decoder = new TextDecoder();
  const indexOf = (base, pointer) => (pointer - base) / Int32Array.BYTES_PER_ELEMENT;
  const storageKey = (base, size) => base + ':' + size;
  function nameAt(pointer) {
    if (!pointer) return '';
    const bytes = new Uint8Array(instance.exports.memory.buffer, pointer);
    return decoder.decode(bytes.subarray(0, bytes.indexOf(0)));
  }

  function readStorage(base, size) {
    return new Int32Array(instance.exports.memory.buffer, base, size).slice();
  }

  function registerStorage(base, size, name = '') {
    const key = storageKey(base, size);
    if (!registeredStorage.has(key)) {
      registeredStorage.add(key);
      effect('sequence', key, name, readStorage(base, size));
    }
    return key;
  }

  function snapshotStorage(base, size, name) {
    const key = registerStorage(base, size, name);
    if (!scope.storage.has(key)) scope.storage.set(key, readStorage(base, size));
    return key;
  }

  function position(base, last, current) {
    return [registerStorage(base, indexOf(base, last)), indexOf(base, current)];
  }

  const linkedKey = owner => 'linked:' + owner;
  const linkedOperations = ['compare', 'read', 'advance', 'retreat'];

  const badDescriptor = 8;
  const illegalSeek = 70;
  const outputStreams = new Map([1, 2].map(fd => [fd, { decoder: new TextDecoder(), pending: '' }]));
  const wasi = {
    fd_close() { return badDescriptor; },
    fd_seek(fd) { return outputStreams.has(fd) ? illegalSeek : badDescriptor; },
    fd_write(fd, iovecs, count, written) {
      const stream = outputStreams.get(fd);
      if (!stream) return badDescriptor;
      const { buffer } = instance.exports.memory;
      const view = new DataView(buffer);
      let bytesWritten = 0;
      for (let i = 0; i < count; ++i) {
        const base = view.getUint32(iovecs + i * 8, true);
        const length = view.getUint32(iovecs + i * 8 + 4, true);
        if (!contractDepth) {
          stream.pending += stream.decoder.decode(new Uint8Array(buffer, base, length), { stream: true });
        }
        bytesWritten += length;
      }
      const lines = stream.pending.split('\n');
      stream.pending = lines.pop();
      for (const line of lines) effect('output', line);
      view.setUint32(written, bytesWritten, true);
      return 0;
    },
  };

  const { instance } = await WebAssembly.instantiate(binary, { wasi_snapshot_preview1: wasi, env: {
    checkpoint: new WebAssembly.Suspending((start, end) => {
      if (contractDepth) return;
      return new Promise((resolve, reject) => {
        pause = { resolve, reject };
        report({ point: { start, end } });
      });
    }),
    scope_begin() {
      if (!contractDepth) scope = { values: [], storage: new Map(), reachable: new Set(), capturedIterators: [] };
    },
    scope_array(pointer, base, size) {
      if (contractDepth) return;
      const name = nameAt(pointer);
      const key = snapshotStorage(base, size, name);
      if (name) scope.values.push([name, 'array', key]);
      else scope.reachable.add(key);
    },
    scope_iterator(pointer, member, base, last, current) {
      if (contractDepth) return;
      const name = nameAt(pointer) + nameAt(member);
      scope.values.push([name, 'iterator', snapshotStorage(base, indexOf(base, last)), indexOf(base, current)]);
    },
    scope_captured_iterator(pointer, base, last, current) {
      if (contractDepth) return;
      const key = snapshotStorage(base, indexOf(base, last));
      scope.capturedIterators.push([nameAt(pointer), key, indexOf(base, current)]);
    },
    linked_snapshot(owner, bidirectional, base, size, pointer, member, index) {
      if (contractDepth) return;
      const key = linkedKey(owner);
      const values = readStorage(base, size);
      const name = nameAt(pointer) + nameAt(member);
      if (!registeredStorage.has(key)) {
        registeredStorage.add(key);
        effect('sequence', key, index < 0 ? name : '', values, bidirectional ? 'dll' : 'sll');
      }
      if (pointer) {
        scope.storage.set(key, values);
        if (name) scope.values.push([name, index < 0 ? 'array' : 'iterator', key, index]);
        else scope.reachable.add(key);
      } else {
        effect('linkedValues', key, values);
      }
    },
    linked_operation(operation, owner, index, other, otherIndex) {
      if (contractDepth) return;
      const position = [linkedKey(owner), index];
      if (operation === 0) effect('compare', position, [linkedKey(other), otherIndex]);
      else effect(linkedOperations[operation], position);
    },
    scope_number(pointer, member, value) {
      if (!contractDepth) scope.values.push([nameAt(pointer) + nameAt(member), 'scalar', value]);
    },
    scope_boolean(pointer, value) {
      if (!contractDepth) scope.values.push([nameAt(pointer), 'scalar', Boolean(value)]);
    },
    compare(base0, last0, current0, base1, last1, current1) {
      if (!contractDepth) effect('compare', position(base0, last0, current0), position(base1, last1, current1));
    },
    read(base, last, current) {
      if (!contractDepth) effect('read', position(base, last, current));
    },
    advance(base, last, current) {
      if (!contractDepth) effect('advance', position(base, last, current));
    },
    retreat(base, last, current) {
      if (!contractDepth) effect('retreat', position(base, last, current));
    },
    predicate(pointer, value, result) {
      if (!contractDepth) effect('predicate', value, result, nameAt(pointer));
    },
    contract_begin: () => { ++contractDepth; },
    contract_end: () => { --contractDepth; },
    contract_failure(post, line, start, end) {
      throw Object.assign(new Error(), { name: 'LabContractError', post, line, point: { start, end } });
    },
  } });
  const run = WebAssembly.promising(instance.exports.run_pilot);
  const initialize = instance.exports._initialize && WebAssembly.promising(instance.exports._initialize);

  async function execute() {
    let error;
    try {
      await initialize?.();
      await run();
    } catch (cause) {
      if (!closed) {
        const { name, message, post, line, point } = cause;
        error = { name, message, post, line, point };
      }
    } finally {
      for (const { decoder, pending } of outputStreams.values()) {
        const text = pending + decoder.decode();
        if (text) effect('output', text);
      }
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
