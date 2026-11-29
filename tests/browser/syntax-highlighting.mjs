import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('mobile EoP keeps C++ syntax colors while stepping', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.goto(new URL('/eop-interactivo/?page=95&snippet=all&impl=cpp', base).href);
    await page.getByRole('button', { name: 'Ver código' }).tap();
    const lab = page.frameLocator('#book-lab');
    const editor = lab.locator('#editorSyntax');
    const start = lab.locator('#startButton:enabled');
    const step = lab.locator('#stepButton:enabled');
    const code = lab.locator('#codeHighlight');
    const color = (locator) => locator.evaluate(node => getComputedStyle(node).color);
    const token = (root, role, name) => root.locator('.token.' + role).filter({ hasText: new RegExp('^' + name + '$') });

    await start.waitFor();
    const functionColor = await color(token(editor, 'function', 'find_if_not'));
    const colors = await Promise.all([
      color(token(editor, 'keyword', 'template')),
      color(token(editor, 'type-name', 'ReadableIterator')),
      color(token(editor, 'contract', 'pre')),
    ]);
    assert.equal(new Set([...colors, functionColor]).size, 4);

    await start.tap();
    await step.waitFor();
    assert.equal(await color(token(code, 'function', 'find_if_not')), functionColor);
    const activeCall = token(code.locator('mark'), 'function', 'find_if_not');
    for (let i = 0; i < 10 && !await activeCall.count() && await step.isVisible(); ++i) {
      await step.tap();
      await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    assert.equal(await code.locator('mark').textContent(), 'return l == find_if_not(f, l, p);');
    assert.equal(await color(activeCall), functionColor);
  } finally {
    await browser.close();
  }
});
