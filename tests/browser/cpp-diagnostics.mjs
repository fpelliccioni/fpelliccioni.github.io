import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('C++ diagnostics preserve their lines and can be copied without the editor filename', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    await page.goto(new URL('/algoritmos/?draft=plus_0', base).href);
    const start = page.locator('#startButton:enabled');
    const editor = page.locator('#codeArea');
    await start.waitFor();
    await editor.fill(
      (await editor.inputValue()).replace(
        'void run() {}',
        'void run() {\n    std::array<int> const d = {2, 4, 3, 6};\n    auto const [f, l] = rng(d);\n}',
      ),
    );
    await start.click();

    const panel = page.locator('#loadError');
    await panel.waitFor({ timeout: 120_000 });
    const diagnostic = panel.locator('#loadErrorMessage');
    const errors = await diagnostic.textContent();
    assert.doesNotMatch(errors, /editor\.cpp/);
    assert.match(errors, /^\d+:\d+: error: use of undeclared identifier 'std'/m);
    assert.match(errors, /\n\s*\d+ \|[ ]+std::array<int>/);
    assert.match(errors, /\n\s*\|[ ]+\^/);
    assert.ok((errors.match(/^\d+:\d+: error:/gm) ?? []).length > 1);
    assert.equal(await diagnostic.evaluate((node) => getComputedStyle(node).whiteSpace), 'pre');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await panel.getByRole('button', { name: 'Copiar errores' }).click();
    await page.getByRole('status').filter({ hasText: 'Errores copiados' }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), errors);
  } finally {
    await browser.close();
  }
});
