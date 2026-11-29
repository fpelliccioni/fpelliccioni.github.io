import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

async function run(lab) {
  const start = lab.locator('#startButton:enabled');
  const step = lab.locator('#stepButton');
  const error = lab.locator('#loadError');
  await start.click();
  await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 45_000 });
  const highlighted = lab.locator('#codeHighlight mark');
  const stops = [];
  for (let i = 0; i < 45 && (await step.isEnabled()); ++i) {
    await step.click();
    await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    if (await highlighted.count()) stops.push(await highlighted.textContent());
  }
  assert.equal(await error.isVisible(), false, await error.textContent());
  assert.equal(await step.isEnabled(), false);
  return stops;
}

test('imported EoP overloads step through both implementations in the reader', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(
      new URL('/interactive-eop/?page=16&snippet=euclidean_norm&impl=cpp&cpp=manual', base).href,
    );
    const lab = page.frameLocator('#book-lab');
    const languages = lab.getByRole('group', { name: 'Implementation language' });
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    const editor = lab.locator('#codeArea');
    assert.match(await editor.inputValue(), /double euclidean_norm\(double x, double y\)/);
    const stops = await run(lab);
    assert(stops.includes('return sqrt(x * x + y * y);'));
    assert(stops.includes('return sqrt(x * x + y * y + z * z);'));
    await lab.locator('svg [data-copy-value="result3"]').getByText('13', { exact: true }).waitFor();

    await page
      .locator('#book-examples')
      .getByRole('button', { name: 'euclidean_norm(x, y, z)', exact: true })
      .click();
    await lab
      .locator('#currentAlgorithm')
      .filter({ hasText: /^euclidean_norm_3$/ })
      .waitFor({ state: 'attached' });
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    const source = await editor.inputValue();
    assert.match(source, /double euclidean_norm\(double x, double y, double z\)/);
    assert.doesNotMatch(source, /double euclidean_norm\(double x, double y\)/);
    await editor.fill(source.replace('3.0, 4.0, 12.0', '0.0, 6.0, 8.0'));
    await run(lab);
    assert.equal(await lab.locator('svg [data-copy-value="result"]').getByText('10', { exact: true }).count(), 1);
  } finally {
    await browser.close();
  }
});

test('the standalone lab links both books and records backward iterator movement', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/algorithms/?snippet=largest_doubling&impl=cpp&cpp=manual', base).href);
    const bibliography = page.locator('.editor-references');
    const eop = bibliography.getByRole('link', { name: /Elements of Programming/ });
    const fm2gp = bibliography.getByRole('link', {
      name: /From Mathematics to Generic Programming/,
    });
    assert.equal(
      await eop.getAttribute('href'),
      '/interactive-eop/?page=73&snippet=largest_doubling&impl=cpp&cpp=manual',
    );
    assert.equal(await fm2gp.getAttribute('href'), 'https://www.fm2gp.com/code/ch04.h');
    await run(page);
    await page.locator('svg [data-copy-value="result"]').getByText('24', { exact: true }).waitFor();

    await page.goto(
      new URL('/algorithms/?snippet=find_backward_if_not_unguarded&impl=cpp&cpp=manual', base).href,
    );
    await run(page);
    assert.equal(await page.evaluate(() => iterators_int.result.index), 1);
    const log = await page.locator('#hg-right-b-b-data').inputValue();
    assert.match(log, /predecessor/);
    assert.equal(log.match(/even\(/g)?.length, 3);
  } finally {
    await browser.close();
  }
});
