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
    vector<int> values = {source(match)};
    values.push_back(13);
    string const label = string(64, 'a') + "bc";
    string_view const text = label;
    pair const ends{values.front(), values.back()};
    std::pair<int, int> const standard = {ends.m0, ends.m1};
    auto const [head, tail] = tuple{standard.first, standard.second};
    auto const [v, last] = rng(values);
    auto const total = accumulate(values.begin(), values.end(), 0);
    auto const length = text.size();
    auto const ready = source(v) == head && tail == 13;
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

test('C++ all draws and tracks the standard singly and doubly linked lists', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/algorithms/?draft=all', base).href);
    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton:enabled');
    const step = page.locator('#stepButton');
    const error = page.locator('#loadError');
    await start.waitFor();
    const original = await editor.inputValue();
    await editor.fill(original.replace(/void run\(\) \{[\s\S]*$/, `void run() {
    list const d = {2, 4, 6};
    forward_list const s = {2, 5, 6};
    auto const [f, l] = rng(d);
    auto const [first, last] = rng(s);
    static_assert(BidirectionalIterator<remove_cv_t<decltype(l)>>);
    static_assert(!BidirectionalIterator<remove_cv_t<decltype(last)>>);
    auto const all_double = all(f, l, even);
    auto const all_single = all(first, last, even);
    auto const tail = source(predecessor(l));
}
`));

    await start.click();
    await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 120_000 });
    for (let i = 0; i < 40 && await step.isEnabled(); ++i) {
      await step.click();
      await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    assert.equal(await error.isVisible(), false, await error.textContent());
    assert.equal(await step.isEnabled(), false);

    const drawing = name => page.locator(`svg [data-copy-value="${name}"]`);
    await drawing('d').getByText('4', { exact: true }).waitFor();
    await drawing('s').getByText('5', { exact: true }).waitFor();
    await drawing('all_double').getByText('true', { exact: true }).waitFor();
    await drawing('all_single').getByText('false', { exact: true }).waitFor();
    await drawing('tail').getByText('6', { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => [iterators_int.f.data.type, iterators_int.first.data.type]), ['dll', 'sll']);
    assert.equal((await page.locator('#hg-right-b-b-data').inputValue()).match(/even\(/g)?.length, 5);
  } finally {
    await browser.close();
  }
});

test('C++ quotient and remainder run with braced returns and a using alias', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    for (const [bookPage, snippet] of [
      [79, 'quotient_remainder_nonnegative'],
      [80, 'quotient_remainder_nonnegative_iterative'],
    ]) {
      await page.goto(new URL(`/interactive-eop/?page=${bookPage}&snippet=${snippet}&impl=cpp`, base).href);
      const lab = page.frameLocator('#book-lab');
      const start = lab.locator('#startButton:enabled');
      const step = lab.locator('#stepButton');
      const error = lab.locator('#loadError');
      await start.waitFor();
      const source = await lab.locator('#codeArea').inputValue();
      assert.match(source, /\busing N = QuotientType<T>;/);
      assert.match(source, /\bpair<QuotientType<T>, T>/);
      assert.match(source, /return \{N\(0\), a\};/);
      assert.doesNotMatch(source, /\btypedef\b|lab::pair|\bpair<N, T>/);

      await start.click();
      await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 120_000 });
      for (let i = 0; i < 80 && await step.isEnabled(); ++i) {
        await step.click();
        await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
      }
      assert.equal(await error.isVisible(), false, await error.textContent());
      assert.equal(await step.isEnabled(), false);
      await lab.locator('svg [data-copy-value="q"]').getByText('11', { exact: true }).waitFor();
      await lab.locator('svg [data-copy-value="r"]').getByText('5', { exact: true }).waitFor();
    }
  } finally {
    await browser.close();
  }
});
