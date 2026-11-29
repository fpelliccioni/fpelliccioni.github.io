import assert from 'node:assert/strict';
import { join } from 'node:path';

import test from 'node:test';
import { chromium, webkit } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

async function routeLocalLibrary(page) {
  const fixtures = process.env.TAO_LOCAL_BUILD;
  if (fixtures) {
    await page.route('https://raw.githubusercontent.com/fpelliccioni/tao-js/master/build/*', route => route.fulfill({
      contentType: 'application/javascript',
      headers: { 'access-control-allow-origin': '*' },
      path: join(fixtures, new URL(route.request().url()).pathname.split('/').at(-1)),
    }));
  }
}

test('the visualization scrolls horizontally only when the drawing needs it', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const stage = page.locator('.visual-stage');
      const dimensions = () => stage.evaluate((el) => ({
        available: el.clientWidth,
        content: el.scrollWidth,
      }));

      for (const size of [10, 80]) {
        const url = new URL('/algoritmos/', base);
        url.searchParams.set('code', `const d = sequence(array_ascending(${size}));\nprint(d);`);
        await page.goto(url.href);
        const placeholder = page.locator('#visualEmpty');
        assert.equal(await placeholder.innerText(), 'Iniciá la ejecución para ver los datos.');
        assert.equal(await placeholder.locator('span').count(), 0);
        const empty = await dimensions();
        assert.equal(empty.content, empty.available);

        assert.equal(await page.locator('.editor-panel > .panel-heading, .visual-panel > .panel-heading').count(), 0);
        const copy = page.locator('.lab-toolbar').getByRole('button', { name: 'Copiar código' });
        if (size === 10) {
          await copy.click();
          assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await page.locator('#codeArea').inputValue());
        }

        await page.locator('#startButton').click();
        const step = page.locator('#stepButton');
        await step.waitFor();
        assert.match(await placeholder.innerText(), /Avanzá hasta/);
        await step.click();
        await step.click();
        await stage.locator('svg text').first().waitFor();
        await placeholder.waitFor({ state: 'hidden' });

        assert.equal(await page.locator('.panel-hint, #editorLanguage').count(), 0);
        if (width > 1050) {
          const source = await page.locator('.editor-content').boundingBox();
          assert.equal((await stage.boundingBox()).y, source.y);
        }

        const { available, content } = await dimensions();
        if (size === 10) {
          assert.equal(content, available);
        } else {
          assert.ok(content > available);
          const scroll = await stage.evaluate((el) => {
            el.scrollLeft = el.scrollWidth;
            const svg = el.querySelector('#sequence svg');
            const box = svg.getBBox();
            return { offset: el.scrollLeft, svgWidth: svg.clientWidth, drawnRight: box.x + box.width };
          });
          assert.ok(scroll.offset > 0);
          assert.ok(scroll.svgWidth >= scroll.drawnRight);
        }
      }
    }
  } finally {
    await browser.close();
  }
});

test('drawn values can be copied by clicking a cell or using the keyboard', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const url = new URL('/algoritmos/', base);
    url.searchParams.set('code', [
      'const d = seq([3, "x,y", "a\\\"b"]);',
      'const linked = seq([9, 8], undefined, undefined, "sll");',
      'let n = 42;',
      'n += 1;',
      'sink(begin(d), 7);',
    ].join('\n'));
    await page.goto(url.href);
    await page.locator('#startButton:enabled').click();
    const step = page.locator('#stepButton');
    await step.waitFor();
    for (let i = 0; i < 40 && await step.isEnabled(); ++i) await step.click();
    assert.equal(await page.locator('#loadError').isVisible(), false);

    const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
    const sequence = page.getByRole('button', { name: 'Copiar d', exact: true });
    assert.equal(await sequence.getByText('7', { exact: true }).count(), 1);
    await sequence.getByText('x,y', { exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'd copiado al portapapeles' }).waitFor();
    assert.equal(await clipboard(), '[7, "x,y", "a\\\"b"]');

    await page.getByRole('button', { name: 'Copiar linked', exact: true }).getByText('9', { exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'linked copiado al portapapeles' }).waitFor();
    assert.equal(await clipboard(), '[9, 8]');

    const scalar = page.getByRole('button', { name: 'Copiar n', exact: true });
    await scalar.press('Enter');
    await page.getByRole('status').filter({ hasText: 'n copiado al portapapeles' }).waitFor();
    assert.equal(await clipboard(), '43');
    assert.equal(await page.locator('#hg-right-y').innerText(), '');
  } finally {
    await browser.close();
  }
});

test('the mobile drawing keeps its scrollbar sizes stable while scrolling', async () => {
  const browser = process.env.EOP_MOBILE_WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const url = new URL('/algoritmos/', base);
    url.searchParams.set('code', Array.from({ length: 9 }, (_, i) => `const d${i} = seq(array_ascending(36));`).join('\n'));
    await page.goto(url.href);
    await page.locator('#startButton:enabled').tap();
    const step = page.locator('#stepButton:enabled');
    for (let i = 0; i < 15 && await step.isVisible(); ++i) await step.tap();
    const stage = page.locator('.visual-stage');
    await stage.locator('[data-copy-value="d8"]').waitFor();
    const sizes = await stage.evaluate(async el => {
      const svg = el.querySelector('svg');
      const sizes = [];
      for (let i = 0; i < 12; ++i) {
        el.scrollLeft += 8;
        el.scrollTop += 8;
        await new Promise(requestAnimationFrame);
        sizes.push([el.clientWidth, el.clientHeight, el.scrollWidth, el.scrollHeight,
          svg.width.baseVal.value, svg.height.baseVal.value, two.width, two.height]);
      }
      return { sizes, left: el.scrollLeft, top: el.scrollTop };
    });
    assert.equal(new Set(sizes.sizes.map(dimensions => dimensions.join(','))).size, 1);
    const [width, height, scrollWidth, scrollHeight, svgWidth, svgHeight, rendererWidth, rendererHeight] = sizes.sizes[0];
    assert.ok(scrollWidth > width && scrollHeight > height);
    assert.ok(sizes.left > 0 && sizes.top > 0);
    assert.deepEqual([svgWidth, svgHeight], [rendererWidth, rendererHeight]);
  } finally {
    await browser.close();
  }
});

test('insertion sort leaves the sorted sequence available to copy without printing it', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
    await routeLocalLibrary(page);
    await page.goto(new URL('/algorithms/?snippet=insertion_sort_classic_0', base).href);
    const start = page.locator('#startButton:enabled');
    await start.waitFor();
    assert.doesNotMatch(await page.locator('#codeArea').inputValue(), /print\(s\)/);
    await start.click();
    const step = page.locator('#stepButton');
    await step.waitFor();
    for (let i = 0; i < 100 && await step.isEnabled(); ++i) await step.click();
    assert.equal(await step.isEnabled(), false);
    assert.equal(await page.locator('#loadError').isVisible(), false);
    const drawing = page.getByRole('button', { name: 'Copy s', exact: true });
    assert.deepEqual(await drawing.getByText(/^(5|34)$/).allTextContents(), ['5', '34']);
    await drawing.getByText('5', { exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'Copied s to the clipboard' }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '[5, 34]');
    assert.equal(await page.locator('#hg-right-y').innerText(), '');
  } finally {
    await browser.close();
  }
});

test('insertion sort can switch test inputs without adding commented code', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
    await routeLocalLibrary(page);
    for (const [path, label, sample] of [
      ['/algoritmos/', 'Datos de prueba', 'Dos elementos'],
      ['/algorithms/', 'Test input', 'Two elements'],
    ]) {
      await page.goto(new URL(path + '?snippet=insertion_sort', base).href);
      const picker = page.getByRole('combobox', { name: label });
      await picker.waitFor();
      assert.equal(await picker.getByRole('option').count(), 6);
      const editor = page.locator('#codeArea');
      const original = await editor.inputValue();
      assert.doesNotMatch(original, /^\s*\/\/\s*(?:var|const) s = seq\(/m);
      await picker.selectOption({ label: sample });
      assert.equal(await editor.inputValue(),
        original.replace('const s = seq(array_descending(), lt);', 'const s = seq([2, 1], lt);'));

      await page.locator('#startButton:enabled').click();
      const step = page.locator('#stepButton');
      await step.waitFor();
      assert.equal(await picker.isDisabled(), true);
      for (let i = 0; i < 100 && await step.isEnabled(); ++i) await step.click();
      const sequence = page.locator('[data-copy-value="s"]');
      await sequence.press('Enter');
      await page.locator('#sessionStatus').filter({ hasText: /s copiado|Copied s/ }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '[1, 2]');
      await page.locator('#editButton').click();
      assert.equal(await picker.isEnabled(), true);
      assert.equal(await picker.locator('option:checked').textContent(), sample);
    }
  } finally {
    await browser.close();
  }
});
