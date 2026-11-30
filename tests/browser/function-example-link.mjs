import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';
const caller = 'rotate_indexed_nontrivial';
const callee = 'k_rotate_from_permutation_indexed';

async function clickToken(editor, token) {
  await editor.scrollIntoViewIfNeeded();
  const point = await editor.evaluate((element, token) => {
    const style = getComputedStyle(element);
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = style.fontSize + ' ' + style.fontFamily;
    const lines = element.value.split('\n');
    const row = lines.findIndex(line => line.includes(token + '('));
    const column = lines[row].indexOf(token);
    const lineHeight = parseFloat(style.lineHeight);
    element.scrollTop = Math.max(0, (row - 2) * lineHeight);
    return {
      x: parseFloat(style.paddingLeft) + (column + 0.5) * measure.measureText('0').width - element.scrollLeft,
      y: parseFloat(style.paddingTop) + (row + 0.5) * lineHeight - element.scrollTop,
    };
  }, token);
  await editor.click({ position: point });
}

test('tooltips link to localized examples and protect edited source', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    for (const [route, label] of [['/algoritmos/', 'Ver ejemplo →'], ['/algorithms/', 'View example →']]) {
      const url = new URL(route, base);
      url.searchParams.set('snippet', caller);
      await page.goto(url.href);
      const editor = page.locator('#codeArea');
      await page.waitForFunction(name => document.querySelector('#codeArea')?.value.includes(name + '('), callee);

      const tooltip = page.locator('.function-tooltip');
      const link = tooltip.getByRole('link', { name: label });
      if (route === '/algoritmos/') {
        await editor.fill((await editor.inputValue()) + '\n// Local edit');
      }
      await clickToken(editor, callee);
      await link.waitFor();
      const destination = new URL(await link.getAttribute('href'));
      assert.equal(destination.pathname, route);
      assert.equal(destination.searchParams.get('snippet'), callee);

      await link.click();
      if (route === '/algoritmos/') {
        await page.getByRole('button', { name: 'Conservar mi código' }).click();
        assert.match(await editor.inputValue(), /Local edit/);
        await page.keyboard.press('Escape');
        await clickToken(editor, callee);
        await link.click();
        await page.getByRole('button', { name: 'Reemplazar código' }).click();
      }
      await page.waitForURL(value => value.searchParams.get('snippet') === callee);
      assert.match(await editor.inputValue(), new RegExp('function ' + callee + '<'));
      assert.match(await editor.inputValue(), /const origin/);

      await clickToken(editor, 'rng');
      await tooltip.waitFor({ state: 'visible' });
      assert.equal(await link.count(), 0);
    }
  } finally {
    await browser.close();
  }
});

test('C++ division and twice tooltips describe the mathematical operations', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const name = 'quotient_remainder_nonnegative';
    for (const [route, description] of [
      ['/algoritmos/', 'Devuelve el cociente'],
      ['/algorithms/', 'Returns quotient'],
    ]) {
      await page.goto(new URL(`${route}?snippet=${name}&impl=cpp`, base).href);
      await page.locator('#startButton:enabled').waitFor();
      const editor = page.locator('#codeArea');
      const tooltip = page.locator('.function-tooltip');
      await clickToken(editor, name);
      await tooltip.waitFor();
      const help = await tooltip.innerText();
      assert.ok(help.includes(`${name}(a, b) → (q, r)`));
      assert.ok(help.includes(description));
      assert.ok(help.includes('a = b·q + r'));
      assert.doesNotMatch(help, /monoid:|safe integer|entero seguro/);
      await page.keyboard.press('Escape');
      await clickToken(editor, 'twice');
      await tooltip.waitFor();
      assert.match(await tooltip.innerText(), /twice\(x\) = x \+ x/);
    }
  } finally {
    await browser.close();
  }
});

test('the EoP example button returns from an example opened through a tooltip', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.setDefaultTimeout(10000);
    await page.goto(new URL('/interactive-eop/?page=200&impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    const lab = page.frameLocator('#book-lab');
    const editor = lab.locator('#codeArea');
    const current = lab.locator('#currentAlgorithm');
    const original = page.getByRole('button', { name: 'merge_n_with_buffer', exact: true });
    await current.filter({ hasText: /^merge_n_with_buffer$/ }).waitFor({ state: 'attached' });
    const layout = page.locator('.reader-layout');
    await clickToken(editor, 'combine_copy_n');
    assert.equal(await layout.getAttribute('data-view'), 'split');
    await lab.getByRole('link', { name: 'View example →' }).click();
    assert.equal(await layout.getAttribute('data-view'), 'split');
    await current.filter({ hasText: /^combine_copy_n$/ }).waitFor({ state: 'attached' });
    assert.match(await editor.inputValue(), /^function combine_copy_n</);
    assert.equal(await original.getAttribute('aria-pressed'), 'false');
    await original.click();
    await current.filter({ hasText: /^merge_n_with_buffer$/ }).waitFor({ state: 'attached' });
    assert.match(await editor.inputValue(), /^function merge_n_with_buffer</);
    assert.equal(await original.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#book-page').inputValue(), '200');
    assert.equal(await layout.getAttribute('data-view'), 'split');
  } finally {
    await browser.close();
  }
});
