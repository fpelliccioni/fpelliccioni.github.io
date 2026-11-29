import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

async function observeCppWork(page) {
  await page.addInitScript(() => {
    if (window === window.top) window.cppWorkerEvents = [];
    if (!['/algorithms/', '/algoritmos/'].includes(location.pathname)) return;
    const events = window.top.cppWorkerEvents;
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      constructor(url, options) {
        super(url, options);
        if (/cpp-browser-worker(?:\.[a-f0-9]+)?\.js$/.test(String(url))) {
          this.id = events.length;
          events.push({ type: 'worker' });
        }
      }
      postMessage(message, ...args) {
        if (this.id !== undefined) {
          events.push({ id: this.id, type: message.type, source: message.source });
        }
        return super.postMessage(message, ...args);
      }
      terminate() {
        if (this.id !== undefined) events.push({ id: this.id, type: 'terminate' });
        return super.terminate();
      }
    };
  });
}

const eventsOf = (page, type) =>
  page.evaluate(type => window.cppWorkerEvents.filter(event => event.type === type), type);

test('C++ waits for edits, cancels stale compilation, and retains the matching binary', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await observeCppWork(page);
    const url = new URL('/algorithms/?snippet=find_if&impl=cpp&cpp=manual&compile=browser', base);
    await page.goto(url.href, { waitUntil: 'domcontentloaded' });
    const start = page.locator('#startButton:enabled');
    const editor = page.locator('#codeArea');
    const next = page.locator('#stepButton:enabled');
    await start.waitFor();

    const original = await editor.inputValue();
    await editor.fill(original + '\n// First edit\n');
    await page.waitForTimeout(1400);
    await editor.fill(original + '\n// Second edit\n');
    await page.waitForTimeout(1400);
    assert.equal((await eventsOf(page, 'compile')).length, 0);
    await page.waitForFunction(() => window.cppWorkerEvents.some(event => event.type === 'compile'));
    const [obsolete] = await eventsOf(page, 'compile');
    assert.match(obsolete.source, /Second edit/);
    assert.equal((await eventsOf(page, 'start')).length, 0);

    const last = original + '\n// Final edit\n';
    await editor.fill(last);
    assert.ok((await eventsOf(page, 'terminate')).some(event => event.id === obsolete.id));
    await start.click();
    await next.waitFor({ timeout: 120_000 });
    assert.match(await page.locator('#codeHighlight').textContent(), /Final edit/);
    assert.equal((await eventsOf(page, 'compile')).length, 2);
    await page.locator('#restartButton:enabled').click();
    await page.waitForFunction(() => window.cppWorkerEvents.filter(event => event.type === 'start').length === 2);
    await next.waitFor();
    assert.equal((await eventsOf(page, 'compile')).length, 2);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await start.waitFor();
    await editor.fill(last);
    await start.click();
    await next.waitFor({ timeout: 120_000 });
    assert.match(await page.locator('#codeHighlight').textContent(), /Final edit/);
    assert.equal((await eventsOf(page, 'compile')).length, 0);
  } finally {
    await browser.close();
  }
});

test('the book compiles only the settled page and Start joins that preparation', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await observeCppWork(page);
    await page.goto(new URL('/eop-interactivo/?page=94&snippet=find_if&impl=cpp', base).href, { waitUntil: 'domcontentloaded' });
    const lab = page.frameLocator('#book-lab');
    const nextPage = page.getByRole('button', { name: 'Página siguiente' });
    const picker = page.locator('#book-page');
    const start = lab.locator('#startButton:enabled');
    await start.waitFor({ state: 'attached' });
    await page.waitForTimeout(1300);
    await nextPage.click();
    assert.equal(await picker.inputValue(), '95');
    await start.waitFor({ state: 'attached' });
    await page.waitForTimeout(1300);
    await page.getByRole('button', { name: 'Página anterior' }).click();
    assert.equal(await picker.inputValue(), '94');
    await nextPage.click();
    assert.equal(await picker.inputValue(), '95');
    await page.getByRole('button', { name: 'Ver código' }).click();
    await start.waitFor();
    assert.equal((await eventsOf(page, 'compile')).length, 0);

    await page.waitForFunction(() => window.cppWorkerEvents.some(event => event.type === 'compile'));
    assert.match((await eventsOf(page, 'compile'))[0].source, /bool all\(/);
    assert.equal((await eventsOf(page, 'start')).length, 0);
    await start.click();
    await lab.locator('#stepButton:enabled').waitFor({ timeout: 120_000 });
    assert.equal((await eventsOf(page, 'compile')).length, 1);
    assert.equal((await eventsOf(page, 'start')).length, 1);
  } finally {
    await browser.close();
  }
});
