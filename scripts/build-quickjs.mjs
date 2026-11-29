import { copyFile, cp, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { cppExamples } from '../src/lab/cpp-examples.js';

const siteRoot = process.argv.includes('--dev') ? 'public' : 'dist';
const output = siteRoot + '/assets/js/algorithms';
const require = createRequire(import.meta.url);

await cp('review/eop/candidates', siteRoot + '/assets/books/eop-drafts', { recursive: true });
await copyFile('review/eop/NOTICE.txt', siteRoot + '/assets/books/eop-drafts/NOTICE.txt');

await build({
  entryPoints: ['src/lab/quickjs.js'],
  outfile: output + '/quickjs.js',
  bundle: true,
  format: 'iife',
  globalName: 'LabQuickJS',
  platform: 'browser',
  target: 'es2020',
  loader: { '.wasm': 'binary' },
  minify: true,
});

await build({
  entryPoints: ['src/lab/cpp-pilot.js'],
  outfile: output + '/cpp-pilot.js',
  bundle: true,
  format: 'iife',
  globalName: 'LabCppPilot',
  platform: 'browser',
  target: 'es2020',
  loader: { '.cpp': 'text', '.wasm': 'binary' },
  minify: true,
  plugins: [{
    name: 'cpp-example-assets',
    setup(builder) {
      builder.onResolve({ filter: /^cpp-example-assets$/ }, () => ({
        path: 'cpp-example-assets', namespace: 'lab',
      }));
      builder.onLoad({ filter: /.*/, namespace: 'lab' }, () => {
        const files = Object.keys(cppExamples);
        const imports = files.flatMap((name, index) => [
          `import source${index} from './cpp/${name}.cpp';`,
          `import demo${index} from './cpp/${name}_demo.cpp';`,
          `import wasm${index} from './cpp/${name}.wasm';`,
        ]);
        const entries = files.map((name, index) =>
          `${JSON.stringify(name)}: { algorithm: source${index}, demo: demo${index}, binary: wasm${index} }`);
        return {
          resolveDir: fileURLToPath(new URL('../src/lab/', import.meta.url)),
          contents: imports.join('\n') + '\nexport default {' + entries.join(',') + '};',
        };
      });
    },
  }],
});

await cp(
  dirname(require.resolve('@yowasp/clang')),
  output + '/cpp-toolchain',
  { recursive: true },
);
await build({
  entryPoints: ['src/lab/cpp-browser-worker.js'],
  outfile: output + '/cpp-browser-worker.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  loader: { '.hpp': 'text' },
  external: ['./cpp-toolchain/bundle.js'],
  minify: true,
});

await copyFile(require.resolve('acorn'), output + '/acorn-modern.js');

const tsDirectory = dirname(require.resolve('typescript'));
const libraries = {};
async function includeLibrary(name) {
  if (Object.hasOwn(libraries, '/' + name)) return;
  const source = await readFile(join(tsDirectory, name), 'utf8');
  libraries['/' + name] = source;
  for (const match of source.matchAll(/<reference lib="([^"]+)"/g)) {
    await includeLibrary('lib.' + match[1] + '.d.ts');
  }
}
await includeLibrary('lib.es2020.d.ts');

await build({
  entryPoints: ['src/lab/typecheck-worker.js'],
  outfile: output + '/typecheck-worker.js',
  bundle: true,
  platform: 'browser',
  target: 'es2020',
  external: ['fs', 'path', 'os', 'crypto', 'perf_hooks', 'inspector', 'module', 'source-map-support'],
  define: { __LAB_TYPESCRIPT_LIBRARIES__: JSON.stringify(libraries) },
  minify: true,
});
