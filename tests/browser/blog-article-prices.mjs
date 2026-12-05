import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('Bitcoin-BTC prices render as prose on mobile after MathJax starts', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await page.goto(new URL('/bitcoin-cash-post-quantum-signatures/', base).href);
    await page.waitForFunction(() => Boolean(window.MathJax?.startup?.promise));
    await page.evaluate(() => window.MathJax.startup.promise);

    const paragraph = page.locator('.prose p').filter({ hasText: 'Bitcoin-BTC went from' });
    assert.equal(await paragraph.locator('mjx-container').count(), 0);
    assert.match(await paragraph.innerText(), /from about USD 59,500 to as low as USD 40,700/);
  } finally {
    await browser.close();
  }
});
