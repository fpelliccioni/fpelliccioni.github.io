import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.argv[2] ?? process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('Elements of Programming orbit algorithms run in the lab', { timeout: 120000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const fixtures = process.env.TAO_LOCAL_BUILD;
    if (fixtures) {
      await page.route('https://raw.githubusercontent.com/fpelliccioni/tao-js/master/build/*', async (route) => {
        const filename = new URL(route.request().url()).pathname.split('/').at(-1);
        await route.fulfill({
          contentType: 'application/javascript',
          headers: { 'access-control-allow-origin': '*' },
          body: await readFile(join(fixtures, filename)),
        });
      });
    }

    async function run(url) {
      await page.goto(url.href);
      await page.locator('#startButton').click();
      const step = page.locator('#stepButton');
      await step.waitFor();
      for (let i = 0; i < 400 && await step.isEnabled(); ++i) await step.click();
      assert.equal(await step.isEnabled(), false, 'the program did not finish');
      return page.locator('#hg-right-y').innerText();
    }

    for (const [name, expected] of [
      ['collision_point', /Terminal state: 3/],
      ['terminating', /Chain terminates: true[^]*Cycle terminates: false/],
      ['collision_point_nonterminating_orbit', /Collision point: 2/],
      ['circular', /Circular: true/],
      ['circular_nonterminating_orbit', /Circular: false/],
      ['convergent_point', /Convergent point: 2/],
      ['convergent_point_guarded', /Guarded convergence: 2/],
      ['connection_point', /Connection point: 1/],
      ['connection_point_nonterminating_orbit', /Connection point: 1/],
      ['orbit_structure', /Orbit: 3, 0, 3/],
      ['orbit_structure_nonterminating_orbit', /Orbit: 1, 2, 1/],
      ['orbits_intersect', /Orbits intersect: true/],
      ['orbit_reachable', /Reachable: true/],
      ['orbit_reachable_nonempty', /Reachable after a step: false/],
      ['power_unary', /State after 3 steps: 3/],
    ]) {
      const url = new URL('/algoritmos/', base);
      url.searchParams.set('snippet', name);
      assert.match(await run(url), expected, name);
    }

    const url = new URL('/algoritmos/', base);
    url.searchParams.set('lang', 'ts');
    url.searchParams.set('code', [
      'const next = (n: number) => n + 1;',
      'const defined = predicate(n => n < 2);',
      'const terminal = connection_point(0, next, defined);',
      'const stopped = collision_point(2, next, defined);',
      'const loop = connection_point_nonterminating_orbit(4, n => n);',
      'print("Terminal states: " + terminal + ", " + stopped);',
      'print("Fixed point: " + loop);',
      'convergent_point(0, 1, n => 1 - n);',
    ].join('\n'));
    const output = await run(url);
    assert.match(output, /Terminal states: 2, 2/);
    assert.match(output, /Fixed point: 4/);
    assert.match(await page.locator('#loadErrorMessage').innerText(), /Precondition failed[^]*same number of steps/i);
  } finally {
    await browser.close();
  }
});

test('the remaining C++ orbit examples run with their book dependencies', { timeout: 120000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const compilerRequests = [];
    await page.route('**/cpp-toolchain/**', route => {
      compilerRequests.push(route.request().url());
      return route.abort();
    });

    const cases = [
      ['power_unary', { result: 3 }],
      ['distance', { result: 3 }],
      ['collision_point_nonterminating_orbit', { result: 2 }],
      ['circular_nonterminating_orbit', { result: false }],
      ['circular', { result: true }],
      ['convergent_point', { result: 2 }],
      ['convergent_point_guarded', { result: 2 }],
      ['connection_point_nonterminating_orbit', { result: 1 }],
      ['connection_point', { result: 1 }],
      ['orbit_structure_nonterminating_orbit', { distance: 1, cycleSteps: 2, point: 1 }],
      ['orbit_structure', { distance: 3, cycleSteps: 0, point: 3 }],
    ];
    async function run(lab, name, results) {
      const step = lab.locator('#stepButton');
      const error = lab.locator('#loadError');
      await lab.locator('#startButton:enabled').click();
      await step.or(error).filter({ visible: true }).first().waitFor();
      for (let i = 0; i < 180 && !await error.isVisible() && await step.isEnabled(); ++i) {
        await step.click();
        await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
      }
      assert.equal(await error.isVisible(), false, name + '\n' + await error.textContent());
      assert.equal(await step.isEnabled(), false, name);
      for (const [variable, value] of Object.entries(results)) {
        await lab.locator(`svg [data-copy-value="${variable}"]`)
          .getByText(String(value), { exact: true }).waitFor();
      }
    }

    for (const [name, results] of cases) {
      const url = new URL('/algoritmos/', base);
      url.searchParams.set('snippet', name);
      url.searchParams.set('impl', 'cpp');
      await page.goto(url.href);
      await page.locator('#startButton:enabled').waitFor();
      assert.doesNotMatch(await page.locator('#codeArea').inputValue(), /@include|Domain<F>|Transformation<F>/, name);
      await run(page, name, results);
    }

    await page.goto(new URL('/eop-interactivo/?page=27&snippet=orbit_structure&impl=cpp', base).href);
    const book = page.frameLocator('#book-lab');
    await book.getByRole('checkbox', { name: 'Mostrar y depurar dependencias' }).check();
    await book.locator('#codeHighlightPre[aria-label="Código con dependencias"]').waitFor();
    const expanded = await book.locator('#codeHighlight').textContent();
    assert.equal((expanded.match(/OrbitDistance distance\(/g) ?? []).length, 1);
    assert.equal((expanded.match(/T collision_point\(/g) ?? []).length, 1);
    assert.doesNotMatch(expanded, /@include/);
    await run(book, 'orbit_structure with dependencies', { distance: 3, cycleSteps: 0, point: 3 });
    assert.deepEqual(compilerRequests, []);
  } finally {
    await browser.close();
  }
});

test('C++ terminating shares collision_point in both dependency views', { timeout: 120000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const compilerRequests = [];
    await page.route('**/cpp-toolchain/**', route => {
      compilerRequests.push(route.request().url());
      return route.abort();
    });

    async function run(lab, debugDependencies) {
      const step = lab.locator('#stepButton');
      const error = lab.locator('#loadError');
      const mark = lab.locator('#codeHighlight mark');
      let steppedIntoCollisionPoint = false;
      await lab.locator('#startButton:enabled').click();
      await step.or(error).filter({ visible: true }).first().waitFor();
      for (let i = 0; i < 100 && !await error.isVisible() && await step.isEnabled(); ++i) {
        await step.click();
        await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
        if (await mark.count() && (await mark.textContent()).startsWith('while (fast != slow)')) {
          steppedIntoCollisionPoint = true;
        }
      }
      assert.equal(await error.isVisible(), false, await error.textContent());
      assert.equal(await step.isEnabled(), false);
      assert.equal(steppedIntoCollisionPoint, debugDependencies);
      await lab.locator('svg [data-copy-value="chainTerminates"]').getByText('true', { exact: true }).waitFor();
      await lab.locator('svg [data-copy-value="cycleTerminates"]').getByText('false', { exact: true }).waitFor();
    }

    await page.goto(new URL('/eop-interactivo/?page=22&snippet=terminating&impl=cpp', base).href);
    const bookLab = page.frameLocator('#book-lab');
    await bookLab.locator('#startButton:enabled').waitFor();
    const source = await bookLab.locator('#codeArea').inputValue();
    assert.match(source, /template <Regular T, Transformation<T> F, UnaryPredicate<T const&> P>/);
    assert.match(source, /p\(x\) ⇔ f\(x\) is defined/);
    assert.doesNotMatch(source, /@include|T collision_point\(/);
    await run(bookLab, false);

    await page.goto(new URL('/algoritmos/?snippet=terminating&impl=cpp', base).href);
    await page.locator('#startButton:enabled').waitFor();
    assert.equal(await page.locator('#codeArea').inputValue(), source);
    await page.getByRole('checkbox', { name: 'Mostrar y depurar dependencias' }).check();
    await page.locator('#codeHighlightPre[aria-label="Código con dependencias"]').waitFor();
    const expanded = await page.locator('#codeHighlight').textContent();
    assert.equal((expanded.match(/T collision_point\(/g) ?? []).length, 1);
    assert.doesNotMatch(expanded, /@include/);
    await run(page, true);
    assert.deepEqual(compilerRequests, []);
  } finally {
    await browser.close();
  }
});

test('C++ collision_point debugs a terminal orbit and a cycle', { timeout: 120000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const compiler = '**/cpp-toolchain/**';
    const compilerRequests = [];
    await page.route(compiler, route => {
      compilerRequests.push(route.request().url());
      return route.abort();
    });

    async function run(lab, linkValues, capturedName, capturedIndex) {
      const step = lab.locator('#stepButton');
      const error = lab.locator('#loadError');
      const mark = lab.locator('#codeHighlight mark');
      const stops = [];
      await lab.locator('#startButton:enabled').click();
      await step.or(error).filter({ visible: true }).first().waitFor();
      for (let i = 0; i < 40 && !await error.isVisible() && await step.isEnabled(); ++i) {
        await step.click();
        await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
        if (await mark.count()) {
          const instruction = await mark.textContent();
          stops.push(instruction);
          if (instruction === 'if (!p(x))' || instruction.startsWith('while (fast != slow)')) {
            const links = lab.locator('svg [data-copy-value="links"]');
            assert.equal(await links.count(), 1, `Expected links at ${instruction}`);
            for (const value of linkValues) {
              assert.ok(await links.getByText(String(value), { exact: true }).count());
            }
            assert.equal(await lab.locator('svg [data-copy-value="unrelated"]').count(), 0);
            assert.deepEqual(await links.evaluate(() => Object.keys(iterators_int)), [capturedName]);
            assert.deepEqual(await links.evaluate((_element, name) => {
              const iterator = iterators_int[name];
              return [iterator.data.displayName, iterator.index];
            }, capturedName), ['links', capturedIndex]);
            await lab.locator('.visual-stage').getByText(capturedName, { exact: true }).waitFor();
          }
        }
      }
      assert.equal(await error.isVisible(), false, await error.textContent());
      assert.equal(await step.isEnabled(), false);
      return stops;
    }

    await page.goto(new URL('/eop-interactivo/?page=21&snippet=collision_point&impl=cpp', base).href);
    const bookLab = page.frameLocator('#book-lab');
    await bookLab.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    const source = await bookLab.locator('#codeArea').inputValue();
    assert.match(source, /template <Regular T, Transformation<T> F, UnaryPredicate<T const&> P>/);
    const stops = await run(bookLab, [1, 2, 3], 'first', 0);
    assert.ok(stops.includes('if (!p(x))'));
    assert.ok(stops.includes('slow = f(slow);'));
    assert.ok(stops.some(line => line.startsWith('while (fast != slow)')));
    await bookLab.locator('svg [data-copy-value="result"]').getByText('3', { exact: true }).waitFor();
    assert.match(await bookLab.locator('#hg-right-b-b-data').inputValue(), /source\(/);
    assert.deepEqual(compilerRequests, []);

    await page.unroute(compiler);
    await page.goto(new URL('/algorithms/?snippet=collision_point&impl=cpp', base).href);
    await page.locator('#startButton:enabled').waitFor();
    const editor = page.locator('#codeArea');
    assert.equal(await editor.inputValue(), source);
    const conceptChecks = [
      'struct ComparableOnly {',
      '    ComparableOnly() = delete;',
      '    bool operator==(ComparableOnly const&) const = default;',
      '};',
      'static_assert(Regular<int>);',
      'static_assert(EqualityComparable<ComparableOnly>);',
      'static_assert(!Regular<ComparableOnly>);',
    ].join('\n');
    await editor.fill(conceptChecks + '\n\n' + source.replace('int const links[] = {1, 2, 3};',
      'int const links[] = {9, 1, 2, 0};\n    int const unrelated[] = {10, 20};')
      .replace('auto const first = begin(links);', 'auto const first = successor(begin(links));')
      .replace('[&](int x) { return source(successor(first, x)); }',
        '[origin = first](int x) { return source(successor(origin, x)); }')
      .replace('[&](int x) { return 0 <= x && x < size(links); }',
        '[](int x) { return 0 <= x && x < 3; }')
      .replace('auto const result = collision_point(0, next, hasNext);',
        'auto const result = collision_point(0, next, hasNext);\n    auto const terminal = collision_point(3, next, hasNext);'));
    await run(page, [9, 1, 2, 0], 'origin', 1);
    await page.locator('svg [data-copy-value="result"]').getByText('2', { exact: true }).waitFor();
    await page.locator('svg [data-copy-value="terminal"]').getByText('3', { exact: true }).waitFor();
  } finally {
    await browser.close();
  }
});
