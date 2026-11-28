import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('C++ find_if steps through the example, algorithm and predicate', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/algoritmos/?pilot=cpp', base).href, { waitUntil: 'domcontentloaded' });
    const start = page.locator('#startButton:enabled');
    await start.waitFor();
    const source = await page.locator('#codeArea').inputValue();
    assert.doesNotMatch(source, /lab::|checkpoint|visualizer/);
    assert.match(source, /^void run\(\) \{$/m);
    await start.click();
    const step = page.locator('#stepButton');
    const highlighted = page.locator('#codeHighlight mark');
    await step.waitFor();
    const next = async expected => {
      await step.click();
      assert.equal(await highlighted.innerText(), expected);
    };
    await next('int const data[] = {1, 3, 8, 5, 6};');
    await next('auto const even = [](int value) {\n        return value % 2 == 0;\n    };');
    await page.locator('svg [data-copy-value="data"]').getByText('8', { exact: true }).waitFor();
    await next('auto const f = begin(data);');
    await next('auto const l = end(data);');
    await next('auto const result = find_if(f, l, even);');
    await next('while (f != l && !p(source(f)))');
    await next('return value % 2 == 0;');
    await page.getByRole('button', { name: 'Copiar value', exact: true }).waitFor();
    await next('f = successor(f);');
    for (let i = 0; i < 10 && await step.isEnabled(); ++i) await step.click();
    assert.equal(await step.isEnabled(), false);
    assert.equal(await page.locator('#loadError').isVisible(), false);
    await page.locator('#sequence').getByText('result', { exact: true }).waitFor();
    assert.equal(await page.locator('#hg-right-y').innerText(), '');
  } finally {
    await browser.close();
  }
});
