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
      assert.doesNotMatch(await debugCode.textContent(), /@include/);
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
        stops,
        trace: await lab.locator('#hg-right-b-b-data').inputValue(),
        counters: await lab.locator('#hg-right-x-b').innerText(),
      };
    }

    await checkbox.waitFor();
    await start.waitFor();
    assert.equal(await checkbox.isChecked(), false);
    const raw = await editor.inputValue();
    assert.match(raw, /^@include find_if_not\.cpp/);
    assert.doesNotMatch(raw, /I find_if_not\(/);
    const compact = await run();
    assert(compact.stops.includes('return l == find_if_not(f, l, p);'));
    assert(!compact.stops.some((stop) => stop.includes('while')));
    assert.equal(compact.trace.match(/even\(/g)?.length, 3);

    await lab.getByRole('button', { name: 'Editar', exact: true }).click();
    await page.getByRole('button', { name: 'Partida', exact: true }).click();
    await checkbox.check();
    await start.waitFor();
    await editor.waitFor();
    await lab.locator('#codeArea[readonly]').waitFor();
    const expandedCode = await editor.inputValue();
    assert.match(expandedCode, /I find_if_not\(/);
    assert.doesNotMatch(expandedCode, /@include/);
    assert.equal(await page.locator('.reader-layout').getAttribute('data-view'), 'split');
    const expanded = await run();
    assert(expanded.stops.some((stop) => stop.startsWith('while (f != l && p(source(f)))')));
    assert(expanded.stops.length > compact.stops.length);
    assert.equal(expanded.trace, compact.trace);
    assert.equal(expanded.counters, compact.counters);

    await lab.getByRole('button', { name: 'Editar', exact: true }).click();
    assert.equal(await editor.inputValue(), raw);
    assert.equal(await checkbox.isChecked(), false);

    await editor.fill(
      raw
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
