import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('the book maps C++ drafts to printed pages and opens an editable empty run', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/eop-interactivo/?page=134', base).href);
    const examples = page.locator('#book-examples');
    await examples.getByRole('button', { name: /find_last.*Borrador C/ }).waitFor();
    await page.getByRole('button', { name: 'Buscar algoritmo', exact: true }).click();
    const search = page.getByRole('searchbox', { name: 'Buscar por nombre' });
    await search.fill('find_last');
    await page
      .locator('#book-nav-results')
      .getByRole('button', { name: /pág\. 134.*Borrador C\+\+.*find_last/ })
      .click();
    assert.equal(await page.locator('#book-page').inputValue(), '134');
    const lab = page.frameLocator('#book-lab');
    const editor = lab.locator('#codeArea');
    await lab.locator('#startButton:enabled').waitFor();
    assert.match(await editor.inputValue(), /I find_last\(I f, I l\)/);
    assert.match(await editor.inputValue(), /void run\(\) \{\}\s*$/);
    assert.equal(await editor.getAttribute('readonly'), null);
    assert.equal(new URL(page.url()).searchParams.get('draft'), 'find_last');

    await page.getByRole('button', { name: 'Buscar algoritmo', exact: true }).click();
    await search.fill('advanced_sort_n');
    await page
      .locator('#book-nav-results')
      .getByRole('button', { name: /pág\. 207.*Solo capítulo.*advanced_sort_n/ })
      .click();
    assert.equal(await page.locator('#book-page').inputValue(), '207');
    await lab.locator('#startButton:enabled').waitFor();
    assert.match(await editor.inputValue(), /advanced_sort_n\(/);
  } finally {
    await browser.close();
  }
});

test('an edited run in a C++ draft compiles and debugs outside the book too', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/algorithms/?draft=plus_0', base).href);
    const start = page.locator('#startButton:enabled');
    await start.waitFor();
    const editor = page.locator('#codeArea');
    assert.match(await editor.inputValue(), /int plus_0\(int a, int b\)/);
    await editor.fill(
      (await editor.inputValue()).replace(
        'void run() {}',
        'void run() {\n    auto const result = plus_0(2, 3);\n}',
      ),
    );
    await start.click();
    const step = page.locator('#stepButton');
    const error = page.locator('#loadError');
    await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 60_000 });
    if (await error.isVisible()) assert.fail(await error.innerText());
    const mark = page.locator('#codeHighlight mark');
    await step.click();
    await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    assert.equal(await mark.textContent(), 'auto const result = plus_0(2, 3);');
    await step.click();
    await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    assert.equal(await mark.textContent(), 'return a + b;');
    await step.click();
    await page.locator('svg [data-copy-value="result"]').getByText('5', { exact: true }).waitFor();
  } finally {
    await browser.close();
  }
});

test('a generated C++ run exercises the draft with the TypeScript sample input', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/algorithms/?draft=find_n', base).href);
    const start = page.locator('#startButton:enabled');
    await start.waitFor();
    const source = await page.locator('#codeArea').inputValue();
    assert.match(source, /int const d\[\] = \{3, 7, 11, 7, 13\};/);
    assert.match(source, /auto const \[result, remaining\] = find_n\(begin\(d\), size\(d\), 7\);/);
    await start.click();
    const step = page.locator('#stepButton');
    const error = page.locator('#loadError');
    await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 60_000 });
    if (await error.isVisible()) assert.fail(await error.innerText());
    for (let i = 0; i < 30 && (await step.isEnabled()); ++i) {
      await step.click();
      await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    assert.equal(await error.isVisible(), false, await error.textContent());
    assert.equal(await step.isEnabled(), false);
    assert.equal(await page.evaluate(() => iterators_int.result.index), 1);
    await page
      .locator('svg [data-copy-value="remaining"]')
      .getByText('4', { exact: true })
      .waitFor();
  } finally {
    await browser.close();
  }
});

test('both count_if overloads work with constrained template parameters', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/algorithms/?draft=count_if', base).href);
    const start = page.locator('#startButton:enabled');
    const step = page.locator('#stepButton');
    const error = page.locator('#loadError');
    await start.waitFor();
    const source = await page.locator('#codeArea').inputValue();
    assert.match(source, /^template <ReadableIterator I, UnaryPredicate<ValueType<I>> P, Iterator J>\nJ count_if/m);
    assert.match(source, /^template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>\nDistanceType<I> count_if/m);
    await start.click();
    await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 60_000 });
    for (let i = 0; i < 65 && await step.isEnabled(); ++i) {
      await step.click();
      await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    assert.equal(await error.isVisible(), false, await error.textContent());
    assert.equal(await step.isEnabled(), false);
    await page.locator('svg [data-copy-value="count"]').getByText('3', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => iterators_int.advanced.index), 3);
  } finally {
    await browser.close();
  }
});

test('interactive EoP shows candidates by default and keeps partial generated runs visible', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const fetched = new Set();
    page.on('request', (request) => fetched.add(new URL(request.url()).pathname));
    await page.goto(new URL('/eop-interactivo/?page=105&snippet=lower_bound_n', base).href);
    const lab = page.frameLocator('#book-lab');
    const editor = lab.locator('#codeArea');
    await lab.locator('#startButton:enabled').waitFor();
    const source = await editor.inputValue();
    assert.match(source, /I lower_bound_n\(/);
    assert.match(source, /void run\(\) \{\s+auto const hasLowerDigitSum/);
    assert.match(source, /lower_bound_n\(begin\(d\), size\(d\), 38, hasLowerDigitSum\)/);
    assert(fetched.has('/assets/books/eop-drafts/lower_bound_n.cpp'));
    assert(fetched.has('/assets/books/eop-drafts/lower_bound_n__run.cpp'));
    await lab.getByRole('button', { name: 'TypeScript', exact: true }).click();
    await lab.getByRole('button', { name: 'TypeScript', pressed: true }).waitFor();
    assert.match(await editor.inputValue(), /function lower_bound_n/);

    await page.goto(
      new URL('/eop-interactivo/?page=100&snippet=find_adjacent_mismatch', base).href,
    );
    await lab.locator('#startButton:enabled').waitFor();
    const partial = await editor.inputValue();
    assert.match(partial, /TODO: adapt from TypeScript/);
    assert.match(partial, /static_assert\(false, .*still needs adaptation/);

    await page.goto(new URL('/eop-interactivo/?page=16&snippet=euclidean_norm_3', base).href);
    await lab.locator('#startButton:enabled').waitFor();
    assert.match(await editor.inputValue(), /euclidean_norm\(2, 3, 6\)/);
    assert(fetched.has('/assets/books/eop-drafts/euclidean_norm_3__run.cpp'));
  } finally {
    await browser.close();
  }
});
