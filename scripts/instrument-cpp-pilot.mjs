// The native build and the browser worker instrument the same source.
import { readFileSync } from 'node:fs';
import { extractContracts, instrumentBrowserSource } from '../src/lab/cpp-browser-instrumentation.js';

const [name, sourcePath, astPath] = process.argv.slice(2);
const source = readFileSync(sourcePath, 'utf8');
const { code, contracts } = extractContracts(source, name);

if (astPath) {
  const { code: generated } = instrumentBrowserSource(code, JSON.parse(readFileSync(astPath, 'utf8')), name, contracts);
  process.stdout.write(generated + '\nextern "C" void run_pilot() { run(); }\n');
} else {
  process.stdout.write(code);
}
