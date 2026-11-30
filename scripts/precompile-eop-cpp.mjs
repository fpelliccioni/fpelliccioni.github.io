import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runClang } from '@yowasp/clang';
import { createCppCompiler } from '../src/lab/cpp-browser-compiler.js';
import { cppExamples } from '../src/lab/cpp-examples.js';
import { cppDraftSource } from '../src/lab/cpp-includes.js';
import { encodeCppProgram } from '../src/lab/cpp-program.js';

// Runnable book examples whose default source is shipped as WebAssembly.
const examples = [
  'all', 'all_n', 'none', 'not_all', 'some', 'find', 'find_not', 'find_if', 'find_if_not',
  'for_each', 'count_if', 'count_if_not', 'euclidean_norm', 'euclidean_norm_3',
  'power_unary', 'distance', 'collision_point', 'terminating', 'collision_point_nonterminating_orbit',
  'circular_nonterminating_orbit', 'circular', 'convergent_point', 'convergent_point_guarded',
  'connection_point_nonterminating_orbit', 'connection_point',
  'orbit_structure_nonterminating_orbit', 'orbit_structure',
  'stein_gcd_nonnegative',
];

export async function precompileEopCpp(draftDirectory, siteRoot) {
  const output = join(siteRoot, 'assets/books/eop-programs');
  await mkdir(output, { recursive: true });
  const readDraft = (filename) => readFile(join(draftDirectory, filename), 'utf8');
  const headers = Object.fromEntries(await Promise.all(
    ['prelude.hpp', 'stdlib.hpp', 'visualizer.hpp'].map(async filename =>
      [filename, await readFile(new URL('../src/lab/cpp/' + filename, import.meta.url), 'utf8')]),
  ));
  const compile = createCppCompiler(runClang, headers, readDraft);
  const programs = {};
  async function save(program) {
    const bytes = new Uint8Array(await encodeCppProgram(program).arrayBuffer());
    const filename = createHash('sha256').update(bytes).digest('hex') + '.bin';
    await writeFile(join(output, filename), bytes);
    return filename;
  }

  for (const example of examples) {
    const name = cppExamples[example]?.algorithmName ?? example;
    const { source, files: hints } = cppDraftSource(
      await readDraft(name + '.cpp'), await readDraft(example + '__run.cpp'),
    );
    const input = { name, source, hints, draft: true };
    try {
      const compact = await compile(input);
      const filename = await save(compact);
      programs[example] = {
        source,
        compact: filename,
        expanded: compact.debugSource.includes.length > 0
          ? await save(await compile({ ...input, debugDependencies: true }))
          : filename,
      };
    } catch (error) {
      throw new Error('Could not precompile the EoP example ' + example + '\n' + error.message, { cause: error });
    }
  }
  return programs;
}
