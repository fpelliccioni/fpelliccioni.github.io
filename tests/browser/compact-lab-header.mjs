import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('the lab opens directly on the controls and keeps help accessible', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ['/algoritmos/', '/algorithms/']) {
        await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
        const header = await page.locator('.lab-header').boundingBox();
        assert.ok(header.height <= (width > 700 ? 70 : 95), `Header height at ${width}px: ${header.height}px`);
        const toolbar = page.locator('.lab-toolbar');
        const controls = await toolbar.boundingBox();
        assert.ok(controls.y - (header.y + header.height) <= 20);
        assert.equal(await page.locator('.lab-intro, .panel-hint, #editorLanguage').count(), 0);

        const help = toolbar.locator('.lab-help');
        await help.locator('summary').click();
        assert.equal(await help.getAttribute('open'), '');
        const panel = await help.locator('div').boundingBox();
        assert.ok(panel.x >= 0 && panel.x + panel.width <= width);
        await help.locator('summary').click();
        assert.equal(await help.getAttribute('open'), null);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
    }
  } finally {
    await browser.close();
  }
});

test('the mobile EoP editor indicates focus in the footer instead of outlining the code', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.goto(new URL('/eop-interactivo/?page=95&snippet=all&impl=cpp&cpp=manual', base).href);
    await page.getByRole('button', { name: 'Ver código' }).tap();
    const lab = page.frameLocator('#book-lab');
    const editor = lab.locator('#codeArea');
    const start = lab.locator('#startButton:enabled');
    const footer = lab.locator('#editorMode');
    const assertFocus = async code => {
      assert.equal(await code.evaluate(node => node === document.activeElement), true);
      assert.equal(await code.evaluate(node => getComputedStyle(node).outlineStyle), 'none');
      assert.equal(await footer.evaluate(node => getComputedStyle(node).textDecorationLine), 'underline');
    };

    await start.waitFor();
    await editor.tap({ position: { x: 8, y: 8 } });
    await assertFocus(editor);

    await start.tap();
    const code = lab.locator('#codeHighlightPre');
    await code.waitFor();
    await code.focus();
    await assertFocus(code);
  } finally {
    await browser.close();
  }
});
