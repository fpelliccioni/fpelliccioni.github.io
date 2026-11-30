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

test('the book compiles after scrolling settles, even with only the PDF visible', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await observeCppWork(page);
    await page.goto(new URL('/eop-interactivo/?page=94&snippet=find_if&impl=cpp&compile=browser', base).href, { waitUntil: 'domcontentloaded' });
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
    await start.waitFor({ state: 'attached' });
    await page.waitForTimeout(1400);
    const stage = page.locator('#book-pdf-stage');
    await stage.evaluate(element => { element.scrollTop += 12; });
    await page.waitForTimeout(1400);
    assert.equal(await picker.inputValue(), '95');
    assert.equal(await start.isVisible(), false);
    assert.equal((await eventsOf(page, 'compile')).length, 0);

    await page.waitForFunction(() => {
      const events = window.cppWorkerEvents;
      const compilation = events.find(event => event.type === 'compile');
      return compilation && events.some(event => event.type === 'terminate' && event.id === compilation.id);
    }, undefined, { timeout: 120_000, polling: 100 });
    const [compilation] = await eventsOf(page, 'compile');
    assert.match(compilation.source, /bool all\(/);
    assert.equal((await eventsOf(page, 'start')).length, 0);
    await page.getByRole('button', { name: 'Ver código' }).click();
    await start.click();
    await lab.locator('#stepButton:enabled').waitFor({ timeout: 120_000 });
    assert.equal((await eventsOf(page, 'compile')).length, 1);
    assert.equal((await eventsOf(page, 'start')).length, 1);
  } finally {
    await browser.close();
  }
});

test('the book starts the original all example on a fresh mobile session without Clang', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await observeCppWork(page);
    const compilerRequests = [];
    await page.route('**/cpp-toolchain/**', route => {
      compilerRequests.push(route.request().url());
      return route.abort();
    });
    await page.goto(new URL('/eop-interactivo/?page=95&snippet=all&impl=cpp', base).href);
    await page.getByRole('button', { name: 'Ver código' }).tap();
    const lab = page.frameLocator('#book-lab');
    const start = lab.locator('#startButton:enabled');
    const step = lab.locator('#stepButton:enabled');
    await start.tap();
    await step.waitFor();
    assert.match(await lab.locator('#codeHighlight').textContent(), /\bbool all\(I f, I l, P p\)/);
    assert.match(await lab.locator('#codeHighlight').textContent(), /int const d\[\] = \{2, 4, 6\}/);
    for (let i = 0; i < 20 && await step.isVisible(); ++i) {
      await step.tap();
      await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    await lab.locator('svg [data-copy-value="result"]').getByText('true', { exact: true }).waitFor();

    await lab.getByRole('button', { name: 'Editar' }).tap();
    await lab.getByRole('checkbox', { name: 'Mostrar y depurar dependencias' }).check();
    await lab.locator('#codeHighlightPre[aria-label="Código con dependencias"]').waitFor();
    assert.match(await lab.locator('#codeHighlight').textContent(), /I find_if_not\(/);
    assert.equal(await step.isVisible(), false);
    await start.tap();
    await step.waitFor();
    assert.match(await lab.locator('#codeHighlight').textContent(), /I find_if_not\(/);
    assert.deepEqual(compilerRequests, []);
    assert.deepEqual(await eventsOf(page, 'compile'), []);
  } finally {
    await browser.close();
  }
});

test('the normal C++ selector publishes all_n with both counted-search dependencies', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const compilerRequests = [];
    await page.route('**/cpp-toolchain/**', route => {
      compilerRequests.push(route.request().url());
      return route.abort();
    });
    await page.goto(new URL('/eop-interactivo/?page=99&snippet=all_n&impl=ts', base).href);
    const lab = page.frameLocator('#book-lab');
    await lab.getByRole('button', { name: 'C++', exact: true }).click();
    await lab.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    const editor = lab.locator('#codeArea');
    const source = await editor.inputValue();
    assert.match(source, /template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>\nbool all_n/);
    assert.match(source, /pre\(readable_counted_range\(f, n\)\)/);
    assert.doesNotMatch(source, /@include|CountedSearchResult<I> find_if/);
    await lab.getByRole('checkbox', { name: 'Mostrar y depurar dependencias' }).check();
    await lab.locator('#codeHighlightPre[aria-label="Código con dependencias"]').waitFor();
    assert.match(await lab.locator('#codeHighlight').textContent(), /CountedSearchResult<I> find_if_n\([^]*CountedSearchResult<I> find_if_not_n\(/);

    await lab.locator('#startButton:enabled').click();
    const step = lab.locator('#stepButton');
    await step.waitFor();
    for (let i = 0; i < 35 && await step.isEnabled(); ++i) {
      await step.click();
      await lab.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    assert.equal(await lab.locator('#loadError').isVisible(), false);
    assert.equal(await step.isEnabled(), false);
    await lab.locator('svg [data-copy-value="result"]').getByText('true', { exact: true }).waitFor();
    const operations = await lab.locator('#hg-right-b-b-data').inputValue();
    assert.equal((operations.match(/even\(/g) ?? []).length, 3);
    assert.doesNotMatch(operations, /even\(7\)/);
    assert.deepEqual(compilerRequests, []);

    await page.goto(new URL('/algoritmos/?snippet=all_n&impl=cpp', base).href);
    await page.locator('#startButton:enabled').waitFor();
    assert.equal(await page.locator('#codeArea').inputValue(), source);
  } finally {
    await browser.close();
  }
});
