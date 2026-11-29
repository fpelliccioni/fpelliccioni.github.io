import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import inventory from '../review/eop/inventory.json' with { type: 'json' };
import { taoExamples, translateRun } from './eop-run-translation.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const review = join(root, 'review/eop');
const output = join(root, '.eop-import');
const emptyRun = /void run\(\)\s*\{\s*\}\s*$/;
const options = parseArgs({
  options: {
    'tao-build': { type: 'string' },
    write: { type: 'boolean' },
    only: { type: 'string', multiple: true },
    help: { type: 'boolean' },
  },
}).values;

if (options.help) {
  console.log(
    'npm run generate:eop-runs -- [--tao-build /path/to/algorithms_extra.js] [--only name] [--write]',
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

const usages = taoExamples(
  options['tao-build'] ? await readFile(options['tao-build'], 'utf8') : await download(),
);
const stage = await mkdtemp(join(tmpdir(), 'eop-runs-'));
const report = [];
const verified = [];
const sources = new Map(inventory.algorithms.map((entry) => [entry.name, entry.source]));

async function compileDraft(name, original, run) {
  const dependencies = new Map();
  const body = original.replace(emptyRun, run + '\n');
  for (;;) {
    const prefix = [...dependencies.values()].reverse().join('\n\n');
    const draft = prefix ? prefix + '\n\n' + body : body;
    await writeFile(join(stage, name + '.cpp'), draft);
    try {
      execFileSync('sh', ['scripts/build-cpp-pilot.sh', name], {
        cwd: root,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, CPP_LAB_DRAFTS: stage, CPP_LAB_OUTPUT: stage },
        timeout: 15_000,
      });
      return {
        draft,
        algorithmStart: prefix ? prefix.length + 2 : 0,
        dependencies: [...dependencies.keys()],
      };
    } catch (error) {
      const diagnostics = error.stderr?.toString() ?? '';
      const missing = Array.from(
        diagnostics.matchAll(/(?:undeclared identifier|call to function) '(\w+)'/g),
        (match) => match[1],
      ).find((target) => sources.has(target) && target !== name && !dependencies.has(target));
      if (!missing || dependencies.size === 8) throw error;
      const source = await readFile(join(review, sources.get(missing)), 'utf8');
      const runStart = source.search(/^void run\s*\(/m);
      if (runStart < 0) throw error;
      dependencies.set(missing, source.slice(0, runStart).trimEnd());
    }
  }
}

try {
  for (const { name, source } of inventory.algorithms) {
    if (options.only && !options.only.includes(name)) continue;
    const path = join(review, source);
    const original = await readFile(path, 'utf8');
    if (!emptyRun.test(original)) {
      report.push({ name, status: 'already has a run' });
      continue;
    }
    const usage = usages.get(name);
    if (!usage) {
      report.push({ name, status: 'no matching TypeScript example' });
      continue;
    }
    let run;
    try {
      run = translateRun(name, usage);
    } catch (error) {
      report.push({ name, status: 'translation pending', reason: error.message });
      continue;
    }

    let built;
    try {
      built = await compileDraft(name, original, run);
    } catch (error) {
      report.push({ name, status: 'compilation pending', reason: describe(error) });
      continue;
    }

    const { draft, algorithmStart, dependencies } = built;
    try {
      execFileSync(
        process.execPath,
        [
          'scripts/check-eop-run.mjs',
          join(stage, name + '.wasm'),
          String(algorithmStart),
          String(draft.indexOf('void run()')),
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

    verified.push({ path, original, draft });
    report.push({ name, status: 'verified', dependencies });
  }
  if (options.write) {
    for (const { path, original, draft } of verified) {
      if ((await readFile(path, 'utf8')) !== original)
        throw new Error(`Source changed during generation: ${path}`);
      await writeFile(path, draft);
    }
  }
  await mkdir(output, { recursive: true });
  await writeFile(join(output, 'run-report.json'), JSON.stringify(report, null, 2) + '\n');
  const summary = Object.groupBy(report, (entry) => entry.status);
  for (const [status, entries] of Object.entries(summary))
    console.log(`${entries.length} ${status}`);
  console.log(
    options.write
      ? 'Updated the verified runs.'
      : 'Preview only. Use --write to update the verified runs.',
  );
  console.log('Report: ' + join(output, 'run-report.json'));
} finally {
  await rm(stage, { recursive: true, force: true });
}
