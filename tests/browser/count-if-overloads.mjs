import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('TypeScript count_if overloads share an example and preserve the accumulator type', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const fixtures = process.env.TAO_LOCAL_BUILD;
    if (fixtures) {
      await page.route(
        'https://raw.githubusercontent.com/fpelliccioni/tao-js/master/build/*',
        async (route) => {
          const filename = new URL(route.request().url()).pathname.split('/').at(-1);
          await route.fulfill({
            contentType: 'application/javascript',
            headers: { 'access-control-allow-origin': '*' },
            body: await readFile(join(fixtures, filename)),
          });
        },
      );
    }
    await page.goto(new URL('/algorithms/?snippet=count_if_basis', base).href);
    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton:enabled');
    const step = page.locator('#stepButton');
    const error = page.locator('#loadError');
    await start.waitFor();
    const source = await editor.inputValue();
    assert.equal((source.match(/^function count_if</gm) ?? []).length, 3);
    assert.doesNotMatch(source, /count_if_basis/);
    assert.equal(await page.locator('#currentAlgorithm').textContent(), 'count_if');

    const numeric = 'const total: number = count_if(f, l, even, 10);';
    await editor.fill(source + '\n' + numeric + '\nprint(total);');
    await start.click();
    await step.waitFor();
    for (let i = 0; i < 85 && (await step.isEnabled()); ++i) await step.click();
    assert.equal(await step.isEnabled(), false);
    assert.equal(await error.isVisible(), false);
    assert.match(await page.locator('#hg-right-y').innerText(), /13/);
    assert.equal(await page.evaluate(() => stats_pred_appls), 15);
    assert.equal(await page.evaluate(() => iterators_int.advanced.index), 3);
    await page.locator('svg [data-copy-value="count"]').getByText('3', { exact: true }).waitFor();

    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await editor.fill(source + '\nconst invalid = count_if(f, l, even, "10");');
    await start.click();
    await error.waitFor();
    assert.match(await error.innerText(), /string.*not assignable.*number \| Iter/);
    assert.equal(await step.isVisible(), false);
  } finally {
    await browser.close();
  }
});
