import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('the included algorithm is stepped over by default and recorded in both views', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/eop-interactivo/?page=95&snippet=all', base).href);
    const lab = page.frameLocator('#book-lab');
    const editor = lab.locator('#codeArea');
    const checkbox = lab.getByRole('checkbox', { name: 'Mostrar y depurar dependencias' });
    const step = lab.locator('#stepButton');
    const start = lab.locator('#startButton:enabled');
    const error = lab.locator('#loadError');
    const debugCode = lab.locator('#codeHighlight');
    const mark = debugCode.locator('mark');

    async function run() {
      await start.click();
      await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 60_000 });
      const source = await debugCode.textContent();
      assert.doesNotMatch(source, /@include/);
      const stops = [];
      for (let i = 0; i < 32 && (await step.isEnabled()); ++i) {
        await step.click();
        await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
        if (await mark.count()) stops.push(await mark.textContent());
      }
      assert.equal(await error.isVisible(), false, await error.textContent());
      assert.equal(await step.isEnabled(), false);
      assert.doesNotMatch(await debugCode.textContent(), /@include/);
      return {
        source,
        stops,
        trace: await lab.locator('#hg-right-b-b-data').inputValue(),
        counters: await lab.locator('#hg-right-x-b').innerText(),
      };
    }

    await checkbox.waitFor();
    await start.waitFor();
    assert.equal(await checkbox.isChecked(), false);
    const source = await editor.inputValue();
    assert.doesNotMatch(source, /@include|I find_if_not\(/);
    const compact = await run();
    assert.doesNotMatch(compact.source, /I find_if_not\(/);
    assert(compact.stops.includes('return l == find_if_not(f, l, p);'));
    assert(!compact.stops.some((stop) => stop.includes('while')));
    assert.equal(compact.trace.match(/even\(/g)?.length, 3);

    await lab.getByRole('button', { name: 'Editar', exact: true }).click();
    await page.getByRole('button', { name: 'Partida', exact: true }).click();
    await checkbox.check();
    const preview = lab.locator('#codeHighlightPre[aria-label="Código con dependencias"]');
    await preview.waitFor();
    const previewSource = await debugCode.textContent();
    assert.match(previewSource, /I find_if_not\(/);
    assert.match(previewSource, /return f;\n\}\n\ntemplate </);
    assert.doesNotMatch(await debugCode.textContent(), /@include/);
    assert.equal(await step.isVisible(), false);
    assert.equal(await editor.isVisible(), false);
    assert.equal(await page.locator('.reader-layout').getAttribute('data-view'), 'split');
    await lab.getByRole('button', { name: 'Editar', exact: true }).click();
    await editor.waitFor();
    assert.equal(await checkbox.isChecked(), true);
    await page.getByRole('button', { name: 'Partida', exact: true }).click();
    await checkbox.uncheck();
    await checkbox.check();
    await preview.waitFor();
    await start.waitFor();
    assert.equal(await editor.inputValue(), source);
    assert.equal(await editor.getAttribute('readonly'), null);
    assert.equal(await page.locator('.reader-layout').getAttribute('data-view'), 'split');
    const expanded = await run();
    assert.equal(expanded.source, previewSource);
    assert(expanded.stops.some((stop) => stop.startsWith('while (f != l && p(source(f)))')));
    assert(expanded.stops.length > compact.stops.length);
    assert.equal(expanded.trace, compact.trace);
    assert.equal(expanded.counters, compact.counters);

    await lab.getByRole('button', { name: 'Editar', exact: true }).click();
    assert.equal(await editor.inputValue(), source);
    await checkbox.uncheck();

    await editor.fill(
      source
        .replace('    pre(readable_bounded_range(f, l))', '')
        .replace('all(f, l, even)', 'all(l, f, even)'),
    );
    await start.click();
    await step.waitFor({ timeout: 60_000 });
    for (let i = 0; i < 10 && (await step.isEnabled()); ++i) {
      await step.click();
      await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    assert.match(await error.innerText(), /Precondición incumplida · find_if_not\.cpp/);
    assert.equal(await mark.textContent(), 'return l == find_if_not(f, l, p);');
    assert.doesNotMatch(await debugCode.textContent(), /@include/);
  } finally {
    await browser.close();
  }
});

test('C++ resolves new calls recursively without importing duplicate or locally defined functions', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/algorithms/?draft=some', base).href);
    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton:enabled');
    const step = page.locator('#stepButton:enabled');
    const error = page.locator('#loadError');
    const copy = page.locator('#codeHighlight');
    await start.waitFor();
    await page.locator('#showCppIncludes').check();
    const example = `@include find_if.cpp
@include find_if.cpp

int square(int x) { return x + 39; }

void run() {
    int const data[] = {1, 4, 3};
    auto const [f, l] = rng(data);
    auto const first = find_if(f, l, even);
    auto const second = find(f, l, 4);
    bool const has_even = some(f, l, even);
    auto const result = source(first) + source(second) + square(1) + has_even;
}
`;
    await editor.evaluate((node, code) => {
      node.setSelectionRange(0, node.value.length);
      const clipboard = new DataTransfer();
      clipboard.setData('text/plain', code);
      node.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: clipboard }));
    }, example);
    assert.match(await editor.inputValue(), /^int square/);
    assert.doesNotMatch(await editor.inputValue(), /@include/);
    await start.click();
    await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 120_000 });
    assert.equal(await error.isVisible(), false, await error.textContent());
    const compiled = await copy.textContent();
    assert.doesNotMatch(compiled, /@include|lab::scoped_checkpoint/);
    assert.equal(compiled.match(/I find_if\(/g)?.length, 1);
    assert.equal(compiled.match(/bool none\(/g)?.length, 1);
    assert.equal(compiled.match(/bool some\(/g)?.length, 1);
    assert.equal(compiled.match(/\bsquare\(/g)?.length, 2);
    assert.doesNotMatch(compiled, /::find\(/);

    for (let i = 0; i < 50 && await step.isVisible(); ++i) {
      await step.click();
      await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    assert.equal(await error.isVisible(), false, await error.textContent());
    await page.locator('svg [data-copy-value="result"]').getByText('49', { exact: true }).waitFor();
  } finally {
    await browser.close();
  }
});
