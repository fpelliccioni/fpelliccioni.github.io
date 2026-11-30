import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium, webkit } from 'playwright-core';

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
        assert.equal(await toolbar.evaluate(node => getComputedStyle(node).borderTopWidth), '0px');
        assert.equal(await page.locator('.lab-workspace').evaluate(node => getComputedStyle(node).gap), '6px');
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

test('the reader and lab share compact dialogs with accessible close buttons', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 780 } });
    async function checkDialog(opener, dialog) {
      await opener.click();
      await dialog.waitFor();
      const style = await dialog.evaluate(node => {
        const css = getComputedStyle(node);
        return { border: css.borderTopWidth, padding: parseFloat(css.paddingTop) };
      });
      assert.equal(style.border, '0px');
      assert.ok(style.padding <= 16);
      await dialog.locator('.catalog-close').click();
      await dialog.waitFor({ state: 'hidden' });
    }

    await page.goto(new URL('/interactive-eop/?page=26', base).href);
    for (const [control, dialog] of [
      ['#book-open-chapters', '#book-chapters'],
      ['#book-open-text-search', '#book-text-search'],
      ['#book-open-algorithms', '#book-algorithms'],
      ['#book-more-examples', '#book-page-algorithms'],
    ]) {
      await checkDialog(page.locator(control), page.locator(dialog));
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(new URL('/algorithms/', base).href);
    await checkDialog(page.locator('#exampleSelect:enabled'), page.locator('#algorithmCatalog'));
    for (const section of ['about', 'course', 'stdlib', 'support']) {
      await page.goto(new URL(`/algorithms-${section}/`, base).href, { waitUntil: 'domcontentloaded' });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), section);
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

test('touching a language button does not focus a text field in the mobile lab', async () => {
  const browser = process.env.EOP_MOBILE_WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.addInitScript(() => {
      window.focusedFields = [];
      document.addEventListener('focusin', ({ target }) => {
        if (target.matches('input, textarea')) window.focusedFields.push(target.id);
      });
    });
    for (const path of ['/algoritmos/?snippet=all', '/eop-interactivo/?page=95&snippet=all']) {
      await page.goto(new URL(path, base).href);
      const embedded = path.startsWith('/eop-interactivo/');
      if (embedded) await page.getByRole('button', { name: 'Ver código' }).tap();
      const lab = embedded ? page.frameLocator('#book-lab') : page;
      const editor = lab.locator('#codeArea');
      const languages = lab.getByRole('group', { name: 'Lenguaje de implementación' });
      const button = name => languages.getByRole('button', { name, exact: true });
      await button('TypeScript').waitFor();
      await button('C++').tap();
      await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
      assert.match(await editor.inputValue(), /void run\(\)/);
      assert.deepEqual(await editor.evaluate(() => window.focusedFields), []);

      // Replacing edited code should also leave the keyboard closed.
      await editor.fill((await editor.inputValue()) + '\n// Cambio local');
      await editor.evaluate(() => { window.focusedFields.length = 0; });
      await button('TypeScript').tap();
      await lab.getByRole('button', { name: 'Reemplazar código' }).tap();
      await languages.getByRole('button', { name: 'TypeScript', pressed: true }).waitFor();
      assert.match(await editor.inputValue(), /function all/);
      assert.deepEqual(await editor.evaluate(() => window.focusedFields), []);

      await editor.tap({ position: { x: 8, y: 8 } });
      assert.equal(await editor.evaluate(node => node === document.activeElement), true);
    }
  } finally {
    await browser.close();
  }
});

test('the mobile algorithm catalog leaves the search field unfocused until tapped', async () => {
  const browser = process.env.EOP_MOBILE_WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    for (const [path, openSelector, searchLabel] of [
      ['/algoritmos/?snippet=all', '#exampleSelect', 'Buscar por nombre o categoría'],
      ['/eop-interactivo/', '#book-open-algorithms', 'Buscar por nombre'],
    ]) {
      await page.goto(new URL(path, base).href);
      await page.locator(openSelector).tap();
      const catalog = page.getByRole('dialog', { name: 'Catálogo de algoritmos' });
      const close = catalog.getByRole('button', { name: 'Cerrar catálogo' });
      const search = catalog.getByRole('searchbox', { name: searchLabel });
      await catalog.waitFor();
      assert.equal(await close.evaluate(button => button === document.activeElement), true);
      await search.tap();
      assert.equal(await search.evaluate(input => input === document.activeElement), true);
      await close.tap();
      await catalog.waitFor({ state: 'hidden' });
      await page.locator(openSelector).tap();
      assert.equal(await close.evaluate(button => button === document.activeElement), true);
    }
  } finally {
    await browser.close();
  }
});

test('the mobile book embeds the compact lab while its initialization script is still loading', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    for (const [path, showCode, showAlgorithms] of [
      ['/eop-interactivo/', 'Ver código', 'Ver todos los algoritmos de la página'],
      ['/interactive-eop/', 'View code', 'Show all algorithms on this page'],
    ]) {
      let resume;
      const loading = new Promise(resolve => { resume = resolve; });
      await page.route(/\/assets\/js\/algorithms\/lab(?:\.[a-f0-9]+)?\.js$/, async route => {
        await loading;
        await route.continue();
      }, { times: 1 });
      try {
        await page.goto(new URL(path + '?page=95&snippet=all&impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
        await page.getByRole('button', { name: showCode }).tap();
        const lab = page.frameLocator('#book-lab');
        await lab.locator('.lab-toolbar').waitFor();
        assert.equal(await lab.locator('body').getAttribute('data-mode'), 'loading');
        assert.equal(await lab.locator('.lab-header').isVisible(), false);
        assert.equal(await lab.locator('.example-control').isVisible(), false);
        assert.equal(await page.getByRole('button', { name: showAlgorithms }).isVisible(), true);

        resume();
        await lab.locator('#startButton:enabled').waitFor();
        assert.equal(await lab.locator('.lab-header').isVisible(), false);
      } finally {
        resume();
      }
    }
  } finally {
    await browser.close();
  }
});

test('the embedded lab uses compact spacing and keeps the main controls and panel names', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(new URL('/interactive-eop/?page=21&snippet=collision_point&impl=cpp', base).href);
      if (width < 700) await page.getByRole('button', { name: 'View code' }).click();
      const lab = page.frameLocator('#book-lab');
      const toolbar = lab.locator('.lab-toolbar');
      await lab.getByRole('button', { name: 'Start', exact: true }).waitFor();
      assert.equal(await toolbar.evaluate(node => getComputedStyle(node).borderTopWidth), '0px');
      assert.ok(await toolbar.getByRole('button', { name: 'Copy code' }).isVisible());
      const editor = await lab.locator('#hg-left').boundingBox();
      const controls = await toolbar.boundingBox();
      assert.ok(editor.y - controls.y - controls.height <= 6);
      const gap = await lab.locator('.lab-workspace').evaluate(node => parseFloat(getComputedStyle(node).gap));
      assert.ok(gap <= 8);
      for (const name of ['Operation log', 'Operations', 'Output', 'Variables & iterators']) {
        const heading = lab.getByRole('heading', { name, exact: true });
        assert.ok(await heading.isVisible());
        assert.ok((await heading.locator('..').boundingBox()).height <= 32);
      }
      assert.equal(await lab.locator('body').evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    }
  } finally {
    await browser.close();
  }
});
