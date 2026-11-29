// The native build and the browser worker instrument the same source.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { algorithmsFor, cppExamples } from '../src/lab/cpp-examples.js';
import { extractContracts, instrumentBrowserSource } from '../src/lab/cpp-browser-instrumentation.js';
import { expandCppIncludes, hasCppIncludes } from '../src/lab/cpp-includes.js';

const [name, sourcePath, astPath] = process.argv.slice(2);
const draft = Boolean(process.env.CPP_LAB_DRAFTS);
if (process.env.CPP_LAB_MANIFEST) {
  Object.assign(cppExamples, JSON.parse(readFileSync(process.env.CPP_LAB_MANIFEST, 'utf8')));
}
if (name === '--list') {
  process.stdout.write(Object.keys(cppExamples).join('\n'));
  process.exit();
}
if (sourcePath === '--source') {
  const files = [...algorithmsFor(name), name + '_demo'];
  process.stdout.write(files.map(file => {
    const path = process.env.CPP_LAB_SOURCES
      ? resolve(process.env.CPP_LAB_SOURCES, file + '.cpp')
      : new URL(`../src/lab/cpp/${file}.cpp`, import.meta.url);
    return readFileSync(path, 'utf8');
  }).join('\n'));
  process.exit();
}

const source = readFileSync(sourcePath, 'utf8');
const includeDirectory = process.env.CPP_LAB_INCLUDE_DIR ?? 'review/eop/candidates';
const sourceView = draft && hasCppIncludes(source)
  ? await expandCppIncludes(source, filename => readFileSync(resolve(includeDirectory, filename), 'utf8'), name + '.cpp')
  : undefined;
const { code, contracts } = extractContracts(sourceView?.expanded ?? source, name, draft);

if (astPath) {
  const { code: generated } = instrumentBrowserSource(
    code, JSON.parse(readFileSync(astPath, 'utf8')), name, contracts, draft, sourceView,
  );
  process.stdout.write(generated + '\nextern "C" void run_pilot() { run(); }\n');
} else {
  process.stdout.write(code);
}
