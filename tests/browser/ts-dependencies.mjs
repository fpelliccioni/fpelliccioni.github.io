import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('TypeScript steps into catalogue dependencies without changing execution', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/eop-interactivo/?page=95&snippet=all&impl=ts', base).href);
    const lab = page.frameLocator('#book-lab');
    const code = lab.locator('#codeHighlight');
    const start = lab.locator('#startButton:enabled');
    const step = lab.locator('#stepButton');
    const checkbox = lab.getByRole('checkbox', { name: 'Mostrar y depurar dependencias' });
    const edit = lab.getByRole('button', { name: 'Editar', exact: true });
    const editor = lab.locator('#codeArea');
    await start.waitFor();
    const original = await editor.inputValue();
    assert.equal(await checkbox.isChecked(), false);

    async function run() {
      await start.click();
      await step.waitFor();
      const stops = [];
      for (let i = 0; i < 35 && await step.isEnabled(); ++i) {
        await step.click();
        const mark = code.locator('mark');
        stops.push(await mark.count() ? await mark.textContent() : '');
      }
      assert.equal(await step.isEnabled(), false);
      assert.equal(await lab.locator('#loadError').isVisible(), false);
      return {
        stops,
        source: await code.textContent(),
        metrics: await lab.locator('#hg-right-x-b').innerText(),
        log: await lab.locator('#hg-right-b-b-data').inputValue(),
        output: await lab.locator('#hg-right-y').innerText(),
      };
    }

    const compact = await run();
    assert.equal(compact.source, original);
    assert(!compact.stops.includes('!equal(f, l) && p(source(f))'));
    await edit.click();
    await checkbox.check();
    const preview = lab.locator('#codeHighlightPre[aria-label="Código con dependencias"]');
    await preview.waitFor();
    const expandedSource = await code.textContent();
    assert.match(expandedSource, /^function find_if_not<I extends Iter<unknown>>/);
    assert.match(expandedSource, /\n}\n\nfunction all</);
    assert.doesNotMatch(expandedSource, /__debug_|start_f\(/);
    assert.equal(await step.isVisible(), false);
    await edit.click();
    await editor.waitFor();
    assert.equal(await editor.inputValue(), original);
    assert.equal(await checkbox.isChecked(), true);

    const expanded = await run();
    assert.equal(expanded.source, expandedSource);
    assert(expanded.stops.includes('!equal(f, l) && p(source(f))'));
    assert(expanded.stops.includes('const np = find_if_not(f, l, p);'));
    assert.equal(expanded.metrics, compact.metrics);
    assert.equal(expanded.log, compact.log);
    assert.equal(expanded.output, compact.output);
    assert.match(expanded.output, /All the elements/);
  } finally {
    await browser.close();
  }
});
