import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('C++ examples can use standard containers and lab iterators in the same program', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/algorithms/?snippet=find_if&impl=cpp', base).href);
    const start = page.locator('#startButton:enabled');
    const editor = page.locator('#codeArea');
    const step = page.locator('#stepButton');
    const error = page.locator('#loadError');

    await start.waitFor();
    const original = await editor.inputValue();
    assert.doesNotMatch(original, /#include|using namespace std/);
    await editor.fill(original.replace(/void run\(\) \{[\s\S]*$/, `void run() {
    array<int, 4> const data = {1, 3, 8, 6};
    auto const [f, l] = rng(data);
    auto const match = find_if(f, l, even);
    std::vector<int> values = {source(match)};
    values.push_back(13);
    string const label = string(64, 'a') + "bc";
    pair<int, int> const ends = {values.front(), values.back()};
    auto const [v, last] = rng(values);
    auto const total = accumulate(values.begin(), values.end(), 0);
    auto const length = label.size();
    auto const ready = source(v) == ends.first && ends.second == 13;
}
`));

    await start.click();
    await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 120_000 });
    for (let i = 0; i < 35 && await step.isEnabled(); ++i) {
      await step.click();
      await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    assert.equal(await error.isVisible(), false, await error.textContent());
    assert.equal(await step.isEnabled(), false);

    const drawing = name => page.locator(`svg [data-copy-value="${name}"]`);
    await drawing('data').getByText('8', { exact: true }).waitFor();
    await drawing('values').getByText('13', { exact: true }).waitFor();
    await drawing('total').getByText('21', { exact: true }).waitFor();
    await drawing('length').getByText('66', { exact: true }).waitFor();
    await drawing('ready').getByText('true', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => iterators_int.v.data.displayName), 'values');
  } finally {
    await browser.close();
  }
});
