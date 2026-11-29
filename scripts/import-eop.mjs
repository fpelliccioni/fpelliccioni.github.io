import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import existing from '../src/lab/cpp/imported.json' with { type: 'json' };
import references from '../src/lab/eop-examples.json' with { type: 'json' };
import { cppExamples } from '../src/lab/cpp-examples.js';
import { instantiateCpp } from '../src/lab/cpp-runtime.js';
import { eopLabExamples } from './eop-lab-examples.mjs';
import { normalizeDefinition, readHeader, returnTypeOf } from './eop-source.mjs';

const official = 'https://elementsofprogramming.com/code/eop.h';
const root = fileURLToPath(new URL('../', import.meta.url));
const destination = join(root, 'src/lab/cpp');
const options = parseArgs({
  options: {
    source: { type: 'string' },
    out: { type: 'string', default: join(root, '.eop-import') },
    install: { type: 'boolean', default: false },
    help: { type: 'boolean' },
  },
}).values;

if (options.help) {
  console.log('npm run import:eop -- [--source eop.h] [--out directory] [--install]');
  process.exit(0);
}

async function download() {
  const response = await fetch(official, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Could not fetch eop.h (HTTP ${response.status})`);
  return response.text();
}

const header = options.source ? await readFile(options.source, 'utf8') : await download();
const { functions, exercises, license } = readHeader(header);
const copyright = license.split('\n')[0];
const out = resolve(options.out);
const candidates = join(out, 'candidates');
await mkdir(candidates, { recursive: true });

const definitions = new Map();
for (const [name, functionsWithName] of functions) {
  definitions.set(
    name,
    functionsWithName.map((definition) => {
      const code = normalizeDefinition(definition);
      return { ...definition, code, returnType: returnTypeOf(code, name) };
    }),
  );
}

function pagesFor(name) {
  return Object.keys(references)
    .filter((page) => references[page].includes(name))
    .map(Number);
}

const format = (value) => JSON.stringify(value, null, 2) + '\n';
function sourceFor(versions) {
  return versions.map((version) => version.code).join('\n\n') + '\n';
}

const notice = license.replace(/^\/\/ ?/gm, '');
await writeFile(join(out, 'NOTICE.txt'), notice);
await writeFile(
  join(candidates, 'NOTICE.md'),
  '# Aviso de copyright\n\n' +
    `Estos borradores se basan en el [código oficial de Elements of Programming](${official}).\n\n` +
    notice,
);
await Promise.all(
  [...definitions].flatMap(([name, versions]) => [
    writeFile(join(candidates, name + '.cpp'), sourceFor(versions)),
    writeFile(join(candidates, name + '__run.cpp'), 'void run() {}\n'),
  ]),
);
const imported = options.install ? await install() : existing;
const inventory = [...definitions].map(([name, versions]) => ({
  name,
  source: 'candidates/' + name + '.cpp',
  pages: pagesFor(name),
  labExamples: Object.keys({ ...cppExamples, ...imported }).filter(
    (id) => (imported[id]?.algorithmName ?? id) === name,
  ),
  versions: versions.map(({ chapter, arity, line }) => ({ chapter, arity, line })),
}));
await writeFile(
  join(out, 'inventory.json'),
  format({
    source: official,
    sha256: createHash('sha256').update(header).digest('hex'),
    exercises,
    algorithms: inventory,
  }),
);
const total = inventory.reduce((count, algorithm) => count + algorithm.versions.length, 0);
console.log(
  `${total} definitions across ${inventory.length} names. Inventory: ${join(out, 'inventory.json')}`,
);

async function install() {
  const next = { ...existing };
  const stage = await mkdtemp(join(tmpdir(), 'eop-lab-'));
  try {
    const staged = [];
    for (const [name, example] of Object.entries(eopLabExamples)) {
      if (Object.hasOwn(cppExamples, name)) continue;
      assert(pagesFor(name).length, `Missing a verified book page for ${name}`);
      const original = example.source ?? name;
      const versions = definitions
        .get(original)
        ?.filter((version) => example.arity === undefined || version.arity === example.arity);
      assert(versions?.length, `No matching definition for ${name} in eop.h`);
      const { predicate, dependencies } = example;
      next[name] = {
        algorithmName: example.source,
        predicate,
        dependencies,
        overloads: versions.map(({ arity, returnType }) => ({ arity, returnType })),
      };
      staged.push(name);
      const lines = typeof example.demo === 'function' ? example.demo(name) : example.demo;
      await writeFile(join(stage, name + '.cpp'), copyright + '\n\n' + sourceFor(versions));
      await writeFile(
        join(stage, name + '_demo.cpp'),
        'void run() {\n    ' + lines.join('\n    ') + '\n}\n',
      );
    }
    if (!staged.length) {
      console.log('No new examples to install.');
      return next;
    }
    for (const name of staged) {
      for (const dependency of next[name].dependencies ?? []) {
        if (!staged.includes(dependency))
          await copyFile(join(destination, dependency + '.cpp'), join(stage, dependency + '.cpp'));
      }
    }
    const manifest = join(stage, 'imported.json');
    await writeFile(manifest, format(next));
    execFileSync('sh', [join(root, 'scripts/build-cpp-pilot.sh'), ...staged], {
      cwd: root,
      stdio: 'inherit',
      env: {
        ...process.env,
        CPP_LAB_MANIFEST: manifest,
        CPP_LAB_SOURCES: stage,
        CPP_LAB_OUTPUT: stage,
      },
    });
    for (const name of staged) {
      await verify(
        name,
        await readFile(join(stage, name + '.wasm')),
        eopLabExamples[name].expected,
      );
    }
    await publish(stage, manifest, staged);
    console.log(`Installed and verified ${staged.length} examples.`);
    return next;
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

async function publish(stage, manifest, staged) {
  const published = [];
  const targetManifest = join(destination, 'imported.json');
  const pending = join(destination, '.imported-' + process.pid + '.json');
  try {
    assert.deepEqual(
      JSON.parse(await readFile(targetManifest, 'utf8')),
      existing,
      'Import manifest changed during the build',
    );
    for (const name of staged) {
      for (const suffix of ['.cpp', '_demo.cpp', '.wasm']) {
        const file = name + suffix;
        const target = join(destination, file);
        await copyFile(join(stage, file), target, constants.COPYFILE_EXCL);
        published.push(target);
      }
    }
    await copyFile(manifest, pending, constants.COPYFILE_EXCL);
    await rename(pending, targetManifest);
  } catch (error) {
    await Promise.all([...published, pending].map((path) => rm(path, { force: true })));
    throw error;
  }
}

async function verify(name, binary, expected) {
  const session = await instantiateCpp(binary);
  try {
    for (let steps = 0; steps < 512; ++steps) {
      const event = await session.next();
      if (event.error)
        throw new Error(`${name}: ${event.error.name} on line ${event.error.line ?? '?'}`);
      if (!event.done) continue;
      for (const [binding, expectedValue] of Object.entries(expected)) {
        const [, kind, value, index] = event.scope.values.find(([key]) => key === binding) ?? [];
        if (typeof expectedValue === 'number') {
          assert.equal(kind, 'scalar', `${name}: ${binding}`);
          assert.equal(value, expectedValue, `${name}: ${binding}`);
        } else {
          assert.equal(kind, 'iterator', `${name}: ${binding}`);
          assert.equal(index, expectedValue.index, `${name}: ${binding}`);
        }
      }
      return;
    }
    throw new Error(`${name} exceeded 512 steps`);
  } finally {
    await session.close();
  }
}
