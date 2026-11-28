import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('C++ find_if steps through the book source and updates the visualization', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/algoritmos/?pilot=cpp', base).href, { waitUntil: 'domcontentloaded' });
    const start = page.locator('#startButton:enabled');
    await start.waitFor();
    const source = await page.locator('#codeArea').inputValue();
    assert.doesNotMatch(source, /lab::|checkpoint|visualizer/);
    await start.click();
    const step = page.locator('#stepButton');
    const highlighted = page.locator('#codeHighlight mark');
    await step.waitFor();
    await step.click();
    assert.equal(await highlighted.innerText(), 'while (f != l && !p(source(f)))');
    await page.locator('svg [data-copy-value="data"]').getByText('8', { exact: true }).waitFor();
    await step.click();
    assert.equal(await highlighted.innerText(), 'f = successor(f);');
    for (let i = 0; i < 10 && await step.isEnabled(); ++i) await step.click();
    assert.equal(await step.isEnabled(), false);
    assert.equal(await page.locator('#loadError').isVisible(), false);
    assert.match(await page.locator('#hg-right-y').innerText(), /Índice: 2/);
  } finally {
    await browser.close();
  }
});
