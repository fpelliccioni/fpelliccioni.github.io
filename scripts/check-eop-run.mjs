import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { instantiateCpp } from '../src/lab/cpp-runtime.js';

const [binary, algorithm, run] = process.argv.slice(2);
const session = await instantiateCpp(await readFile(binary));
let enteredAlgorithm = false;
try {
  for (let step = 0; step < 512; ++step) {
    const event = await session.next();
    if (event.error)
      throw new Error(event.error.message || `Contract failed at line ${event.error.line}`);
    if (event.point?.start >= Number(algorithm) && event.point.start < Number(run))
      enteredAlgorithm = true;
    for (const [kind, position] of event.effects) {
      if (!['read', 'advance', 'retreat'].includes(kind)) continue;
      const [key, index] = position;
      const size = Number(key.split(':')[1]);
      assert(
        Number.isInteger(index) &&
          (kind === 'retreat' ? index > 0 && index <= size : index >= 0 && index < size),
        'The example moved or read outside its sequence.',
      );
    }
    if (event.done) {
      assert(enteredAlgorithm, 'The example ended without reaching the algorithm.');
      break;
    }
    if (step === 511) throw new Error('The example exceeded 512 debugger steps.');
  }
} finally {
  await session.close();
}
