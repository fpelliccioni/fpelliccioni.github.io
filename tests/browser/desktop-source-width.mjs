import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('the source panel gains desktop width without overflowing the page', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    for (const width of [390, 900, 1051, 1100, 1440, 1500, 1900]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(new URL('/algoritmos/', base).href, { waitUntil: 'domcontentloaded' });

      const measure = () => page.locator('#hg-left').evaluate((el) => el.getBoundingClientRect().width);
      const after = await measure();
      const oldGrid = await page.addStyleTag({ content: `
        @media (min-width: 1051px) and (max-width: 1499px) {
          .lab-workspace { grid-template-columns: minmax(460px, 1.4fr) minmax(280px, 1fr) minmax(200px, 0.65fr); }
        }
        @media (min-width: 1500px) {
          .lab-workspace { grid-template-columns: minmax(460px, 1.4fr) minmax(380px, 1.1fr) minmax(250px, 0.65fr); }
        }
      ` });
      const before = await measure();
      await oldGrid.evaluate((el) => el.remove());

      if (width >= 1051) {
        assert.ok(after >= before + 8, `${width}px viewport: source width ${before}px → ${after}px`);
        const canvas = await page.locator('.visual-panel').boundingBox();
        assert.ok(canvas.width >= 480, `${width}px viewport: canvas width ${canvas.width}px`);
      } else {
        assert.equal(after, before);
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  } finally {
    await browser.close();
  }
});

test('the operation log and variable panels swap positions across lab layouts', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    for (const route of ['algoritmos', 'algorithms']) {
      for (const [width, height] of [[390, 844], [900, 900], [1280, 720], [1366, 768], [1440, 900]]) {
        await page.setViewportSize({ width, height });
        await page.goto(new URL('/' + route + '/', base).href, { waitUntil: 'domcontentloaded' });
        const [editor, visual, log, metrics, output, variables] = await Promise.all(
          ['.editor-panel', '.visual-panel', '.log-panel', '.metrics-panel', '.console-panel', '.state-panel']
            .map(selector => page.locator(selector).boundingBox()),
        );
        assert.equal(log.x, visual.x);
        assert.ok(log.y >= visual.y + visual.height);
        if (width <= 700) {
          assert.ok(visual.height >= 210 && visual.height <= 310);
          assert.ok(metrics.y >= log.y + log.height);
          assert.ok(variables.y >= output.y + output.height);
        } else if (width <= 1050) {
          assert.equal(variables.x, editor.x);
          assert.equal(variables.x + variables.width, output.x + output.width);
          assert.ok(variables.y >= output.y + output.height);
        } else {
          const logBody = await page.locator('#hg-right-b-b-data').boundingBox();
          assert.ok(logBody.y + logBody.height <= height, `${width} × ${height}: the operation log fits in the initial viewport`);
          assert.equal(log.y, metrics.y);
          assert.equal(variables.x, metrics.x);
          assert.equal(variables.y, output.y);
          await page.locator('#startButton:enabled').waitFor();
          const fits = await page.locator('#hg-right-x-a').evaluate((element) => {
            const content = document.createElement('div');
            content.style.height = '480px';
            element.replaceChildren(content);
            return element.scrollHeight > element.clientHeight &&
              element.getBoundingClientRect().bottom <= element.parentElement.getBoundingClientRect().bottom;
          });
          assert.ok(fits, 'Long variable lists scroll within their panel');
        }
      }
    }
  } finally {
    await browser.close();
  }
});

test('the operation log fits in the desktop book split view', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await page.goto(new URL('/eop-interactivo/?page=95&snippet=all', base).href);
    const frame = page.locator('#book-lab');
    const lab = frame.contentFrame();
    await lab.locator('#startButton:enabled').waitFor();
    const [viewport, logBody] = await Promise.all([
      frame.boundingBox(), lab.locator('#hg-right-b-b-data').boundingBox(),
    ]);
    assert.ok(logBody.y + logBody.height <= viewport.y + viewport.height);
  } finally {
    await browser.close();
  }
});
