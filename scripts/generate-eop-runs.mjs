import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import inventory from '../review/eop/inventory.json' with { type: 'json' };
import { cppExamples } from '../src/lab/cpp-examples.js';
import { taoExamples, translateRun } from './eop-run-translation.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const review = join(root, 'review/eop');
const output = join(root, '.eop-import');
const emptyRun = /void run\(\)\s*\{\s*\}\s*$/;
const options = parseArgs({
  options: {
    'tao-build': { type: 'string' },
    write: { type: 'boolean' },
    check: { type: 'boolean' },
    only: { type: 'string', multiple: true },
    help: { type: 'boolean' },
  },
}).values;

if (options.help) {
  console.log(
    'npm run generate:eop-runs -- [--tao-build /path/to/algorithms_extra.js] [--only name] [--write] [--check]',
  );
  process.exit(0);
}

async function download() {
  const response = await fetch(
    'https://raw.githubusercontent.com/fpelliccioni/tao-js/master/build/algorithms_extra.js',
    {
      signal: AbortSignal.timeout(30_000),
    },
  );
  if (!response.ok) throw new Error(`Could not load tao-js examples (HTTP ${response.status}).`);
  return response.text();
}

function describe(error) {
  const stderr = error.stderr?.toString().trim() ?? '';
  return (
    stderr.split('\n').find((line) => /error:|^Error:|^AssertionError/.test(line)) || error.message
  );
}

const taoSource = options['tao-build']
  ? await readFile(options['tao-build'], 'utf8')
  : await download();
const usages = taoExamples(taoSource);
const stage = await mkdtemp(join(tmpdir(), 'eop-runs-'));
const report = [];
const updates = [];
const sources = new Map(inventory.algorithms.map((entry) => [entry.name, entry.source]));
const examples = [
  ...inventory.algorithms,
  ...Object.entries(cppExamples).flatMap(([name, example]) =>
    example.algorithmName && sources.has(example.algorithmName)
      ? [{ name, source: sources.get(example.algorithmName), algorithm: example.algorithmName }]
      : [],
  ),
];

async function compileDraft(name, original, run, findDependencies) {
  const dependencies = new Map();
  for (;;) {
    const prefix = [...dependencies.values()].reverse().join('\n\n');
    const source = prefix ? prefix + '\n\n' + original : original;
    await writeFile(join(stage, name + '.cpp'), source + '\n' + run);
    try {
      execFileSync('sh', ['scripts/build-cpp-pilot.sh', name], {
        cwd: root,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, CPP_LAB_DRAFTS: stage, CPP_LAB_OUTPUT: stage },
        timeout: 15_000,
      });
      return {
        source,
        algorithmStart: prefix ? prefix.length + 2 : 0,
        dependencies: [...dependencies.keys()],
      };
    } catch (error) {
      if (!findDependencies) throw error;
      const diagnostics = error.stderr?.toString() ?? '';
      const missing = Array.from(
        diagnostics.matchAll(/(?:undeclared identifier|call to function) '(\w+)'/g),
        (match) => match[1],
      ).find((target) => sources.has(target) && target !== name && !dependencies.has(target));
      if (!missing || dependencies.size === 8) throw error;
      const source = await readFile(join(review, sources.get(missing)), 'utf8');
      dependencies.set(missing, source.trimEnd());
    }
  }
}

try {
  for (const { name, source, algorithm = name } of examples) {
    if (options.only && !options.only.includes(name)) continue;
    const path = join(review, source);
    const original = await readFile(path, 'utf8');
    const runPath = join(review, 'candidates', name + '__run.cpp');
    const previousRun = await readFile(runPath, 'utf8').catch((error) => {
      if (error.code === 'ENOENT') return '';
      throw error;
    });
    const generate = !previousRun || emptyRun.test(previousRun);
    let run = previousRun;
    if (generate) {
      const usage = usages.get(name);
      if (!usage) {
        report.push({ name, status: 'no matching TypeScript example' });
        continue;
      }
      run = translateRun(algorithm, usage, taoSource, name) + '\n';
      updates.push({ path: runPath, original: previousRun, content: run });
    } else if (!options.check) {
      report.push({ name, status: 'already has a run' });
      continue;
    }

    if (run.includes('This generated example still needs adaptation')) {
      report.push({ name, status: 'translation pending' });
      continue;
    }
    let built;
    try {
      built = await compileDraft(name, original, run, generate);
    } catch (error) {
      report.push({ name, status: 'compilation pending', reason: describe(error) });
      continue;
    }

    const { source: builtSource, algorithmStart, dependencies } = built;
    try {
      execFileSync(
        process.execPath,
        [
          'scripts/check-eop-run.mjs',
          join(stage, name + '.wasm'),
          String(algorithmStart),
          String(builtSource.length + 1),
        ],
        {
          cwd: root,
          stdio: ['ignore', 'pipe', 'pipe'],
          timeout: 7_000,
        },
      );
    } catch (error) {
      report.push({ name, status: 'execution pending', reason: describe(error) });
      continue;
    }

    if (builtSource !== original) updates.push({ path, original, content: builtSource });
    report.push({ name, status: 'verified', dependencies });
  }
  if (options.write) {
    for (const { path, original, content } of updates) {
      const current = await readFile(path, 'utf8').catch((error) => {
        if (error.code === 'ENOENT') return '';
        throw error;
      });
      if (current !== original) throw new Error(`Source changed during generation: ${path}`);
      await writeFile(path, content);
    }
  }
  await mkdir(output, { recursive: true });
  await writeFile(join(output, 'run-report.json'), JSON.stringify(report, null, 2) + '\n');
  const summary = Object.groupBy(report, (entry) => entry.status);
  for (const [status, entries] of Object.entries(summary))
    console.log(`${entries.length} ${status}`);
  console.log(
    options.write
      ? 'Saved generated runs, including attempts that need adaptation.'
      : 'Preview only. Use --write to save generated runs.',
  );
  console.log('Report: ' + join(output, 'run-report.json'));
} finally {
  await rm(stage, { recursive: true, force: true });
}
