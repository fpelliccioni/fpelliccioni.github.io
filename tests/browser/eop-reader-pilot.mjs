import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { chromium, webkit } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';
const officialPdf = 'https://elementsofprogramming.com/eop.pdf';

async function enterPage(input, value) {
  await input.fill(value);
  await input.press('Enter');
}

async function jumpToChapter(page, start) {
  await page.locator('#book-open-chapters').click();
  await page.locator(`[data-chapter-page="${start}"]`).click();
  await page.locator('#book-chapters').waitFor({ state: 'hidden' });
}

test('legacy EoP links preserve the page, example, language, and fragment', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const suffix = '?page=95&snippet=find_if&impl=ts#book-page';
    for (const [legacy, current, lang] of [
      ['/interactive-eop/', '/eop/', 'en'],
      ['/eop-interactivo/', '/eop/es/', 'es'],
    ]) {
      await page.goto(new URL(legacy + suffix, base).href, { waitUntil: 'commit' });
      await page.waitForURL(url => url.pathname === current);
      await page.waitForFunction(() => document.querySelector('#book-page')?.value === '95');
      const url = new URL(page.url());
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      assert.equal(url.searchParams.get('page'), '95');
      assert.equal(url.searchParams.get('snippet'), 'find_if');
      assert.equal(url.searchParams.get('impl'), 'ts');
      assert.equal(url.hash, '#book-page');
    }
  } finally {
    await browser.close();
  }
});

test('the chapter 2 reader links printed pages to runnable examples', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const fixtures = process.env.TAO_LOCAL_BUILD;
    if (fixtures) {
      await page.route('https://raw.githubusercontent.com/fpelliccioni/tao-js/master/build/*', async route => {
        const name = new URL(route.request().url()).pathname.split('/').at(-1);
        await route.fulfill({
          contentType: 'application/javascript',
          headers: { 'access-control-allow-origin': '*' },
          body: await readFile(join(fixtures, name)),
        });
      });
    }
    await page.goto(new URL('/eop/es/?impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    const views = page.getByRole('group', { name: 'Vista del lector' });
    assert.deepEqual(await views.getByRole('button').allTextContents(), ['PDF', 'Partida', 'Lab']);
    assert.equal(await views.getByRole('button', { pressed: true }).innerText(), 'Partida');
    const pdf = page.locator('.book-pdf-page[aria-current=page] iframe');
    await page.waitForFunction(url => document.querySelector('.book-pdf-page[aria-current=page] iframe')?.getAttribute('src')?.startsWith(url + '#page=35'), officialPdf);
    const printedPage = await pdf.locator('..').boundingBox();
    const renderedPage = await pdf.boundingBox();
    assert.ok(renderedPage.width > printedPage.width * 1.14);
    assert.ok(renderedPage.y < printedPage.y);
    assert.equal(await page.locator('#book-pdf-stage').evaluate(node => node.scrollWidth <= node.clientWidth), true);
    const picker = page.locator('#book-page');
    assert.equal(await picker.inputValue(), '21');
    const lab = page.frameLocator('#book-lab');
    await lab.locator('#startButton:enabled').waitFor();
    assert.equal(await lab.locator('.editor-references').count(), 0);
    assert.equal(await lab.locator('#currentAlgorithm').innerText(), 'collision_point');
    const examples = page.getByRole('group', { name: 'Algoritmos de la página' });
    assert.equal(await examples.getByRole('button').count(), 1);
    assert.equal(await examples.getByRole('button', { name: 'collision_point', pressed: true }).count(), 1);
    assert.equal(await page.locator('.analyzer').getByRole('heading').count(), 0);
    assert.equal(await page.locator('.analyzer').getByRole('link').count(), 0);
    const toolbar = lab.locator('.lab-toolbar');
    const start = await lab.locator('#startButton').boundingBox();
    const help = lab.locator('.lab-help');
    const helpButton = await help.locator('summary').boundingBox();
    assert.ok((await toolbar.boundingBox()).height <= 45, 'the embedded execution toolbar fits on one compact row');
    assert.ok(Math.abs(start.y - helpButton.y) <= 6, 'help shares the execution row');
    await help.locator('summary').click();
    assert.equal(await help.locator('div').isVisible(), true);
    await help.locator('summary').click();
    assert.equal(await page.locator('.reader-layout').getAttribute('data-view'), 'split');
    const splitView = page.getByRole('button', { name: 'Partida', exact: true });
    if (process.env.EOP_NATIVE_SCREENSHOT) await page.screenshot({ path: process.env.EOP_NATIVE_SCREENSHOT });

    await page.getByRole('button', { name: 'Página siguiente' }).click();
    assert.equal(await picker.inputValue(), '22');
    assert.match(await pdf.getAttribute('src'), /#page=36&/);
    assert.equal(await examples.getByRole('button').count(), 2);
    await examples.getByRole('button', { name: 'terminating', exact: true }).click();
    const readerLayout = page.locator('.reader-layout');
    assert.equal(await readerLayout.getAttribute('data-view'), 'split');
    await examples.click({ position: { x: 2, y: 2 } });
    assert.equal(await readerLayout.getAttribute('data-view'), 'lab');
    await splitView.click();
    assert.equal(await examples.getByRole('button', { name: 'terminating', pressed: true }).count(), 1);
    assert.equal(await examples.getByRole('button', { name: 'collision_point', pressed: false }).count(), 1);
    await lab.locator('#currentAlgorithm').filter({ hasText: /^terminating$/ }).waitFor({ state: 'attached' });
    await lab.locator('#startButton:enabled').waitFor();
    await lab.locator('#startButton').click();
    await lab.locator('#stepButton').waitFor({ state: 'visible' });
    assert.ok((await toolbar.boundingBox()).height <= 45, 'the toolbar stays compact while stepping');

    await splitView.click();
    await enterPage(picker, '15');
    assert.equal(await examples.innerText(), 'Sin algoritmos asociados a esta página.');
    assert.equal(await page.locator('#book-lab').isVisible(), true);
    assert.equal(await lab.locator('#stepButton:enabled').isVisible(), true);
    assert.equal(await lab.locator('#currentAlgorithm').innerText(), 'terminating');
    await enterPage(picker, '22');

    const stage = page.locator('#book-pdf-stage');
    const layout = page.locator('.reader-layout');
    await splitView.click();
    const splitBook = await page.locator('.book').boundingBox();
    const splitLab = await page.locator('.analyzer').boundingBox();
    assert.ok(splitBook && splitLab);

    await stage.click({ position: { x: 100, y: 100 } });
    assert.equal(await layout.getAttribute('data-view'), 'pdf');
    const focusedBook = await page.locator('.book').boundingBox();
    assert.ok(focusedBook && focusedBook.width > splitBook.width);
    assert.equal(await picker.inputValue(), '22');
    const labPeek = page.getByRole('button', { name: 'Dar foco al lab' });
    assert.equal(await labPeek.isVisible(), true);
    await labPeek.click();
    assert.equal(await layout.getAttribute('data-view'), 'lab');
    const focusedLab = await page.locator('.analyzer').boundingBox();
    const pdfPeek = page.getByRole('button', { name: 'Dar foco al PDF' });
    assert.ok(focusedLab && focusedLab.width > splitLab.width && await pdfPeek.isVisible());
    assert.equal(await lab.locator('#stepButton:enabled').isVisible(), true);
    assert.equal(await lab.locator('#currentAlgorithm').innerText(), 'terminating');
    if (process.env.EOP_FOCUS_SCREENSHOT) await page.screenshot({ path: process.env.EOP_FOCUS_SCREENSHOT });
    await pdfPeek.click();
    assert.equal(await layout.getAttribute('data-view'), 'pdf');
    await splitView.click();
    assert.equal(await layout.getAttribute('data-view'), 'split');
    assert.equal(await picker.inputValue(), '22');

    const stageBounds = await stage.boundingBox();
    assert.ok(stageBounds);
    const currentHeight = (await page.locator('.book-pdf-page[aria-current=page]').boundingBox()).height;
    await page.mouse.move(stageBounds.x + stageBounds.width / 2, stageBounds.y + stageBounds.height / 2);
    await page.mouse.wheel(0, currentHeight + 8);
    await page.waitForFunction(() => document.querySelector('#book-page')?.value === '23');
    assert.match(await pdf.getAttribute('src'), /#page=37&/);
    await page.getByRole('button', { name: 'collision_point_nonterminating_orbit', exact: true }).waitFor();
    assert.equal(new URL(page.url()).searchParams.get('page'), '23');
    assert.equal(await lab.locator('#currentAlgorithm').innerText(), 'terminating');
    assert.equal(await lab.locator('#stepButton').isVisible(), true);

    await splitView.click();
    await enterPage(picker, '15');
    await lab.locator('#editButton:enabled').click();
    await page.locator('#book-lab').waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#book-lab').getAttribute('src'), null);

    await splitView.click();
    await enterPage(picker, '17');
    await page.getByRole('button', { name: 'Página anterior' }).click();
    assert.equal(await picker.inputValue(), '16');
    assert.match(await pdf.getAttribute('src'), /#page=30&/);
    for (const [label, name, output] of [
      ['abs(x)', 'abs', /Absolute value: 7/],
      ['euclidean_norm(x, y)', 'euclidean_norm', /Euclidean norm: 5/],
      ['euclidean_norm(x, y, z)', 'euclidean_norm_3', /Euclidean norm: 7/],
    ]) {
      await page.getByRole('button', { name: label, exact: true }).click();
      await lab.locator('#currentAlgorithm').filter({ hasText: new RegExp('^' + name + '$') }).waitFor({ state: 'attached' });
      if (name.startsWith('euclidean_norm')) {
        assert.match(await lab.locator('#codeArea').inputValue(), / = sqrt\(squaredLength\);/);
      }
      await lab.locator('#startButton:enabled').click();
      const step = lab.locator('#stepButton');
      await step.waitFor({ state: 'visible' });
      for (let i = 0; i < 30 && await step.isEnabled(); ++i) await step.click();
      assert.match(await lab.locator('#hg-right-y').innerText(), output);
    }
    await splitView.click();
    await page.mouse.move(stageBounds.x + stageBounds.width / 2, stageBounds.y + stageBounds.height / 2);
    await page.mouse.wheel(0, currentHeight + 8);
    await page.waitForFunction(() => document.querySelector('#book-page')?.value === '17');
    await page.getByRole('button', { name: 'Suma de 32 bits', pressed: true }).waitFor();
    await lab.locator('#currentAlgorithm').filter({ hasText: /^addition_defined_int32$/ }).waitFor({ state: 'attached' });
    await lab.locator('#startButton:enabled').click();
    const additionStep = lab.locator('#stepButton');
    await additionStep.waitFor({ state: 'visible' });
    for (let i = 0; i < 100 && await additionStep.isEnabled(); ++i) await additionStep.click();
    const additionOutput = await lab.locator('#hg-right-y').innerText();
    assert.ok(additionOutput.includes('2147483646 + (1): true'), additionOutput);
    assert.ok(additionOutput.includes('2147483647 + (1): false'), additionOutput);
    assert.ok(additionOutput.includes('-2147483647 + (-1): true'), additionOutput);
    assert.ok(additionOutput.includes('-2147483648 + (-1): false'), additionOutput);
    assert.ok(additionOutput.includes('2147483648 + (-1): false'), additionOutput);

    await splitView.click();
    await enterPage(picker, '15');
    assert.equal(await examples.innerText(), 'Sin algoritmos asociados a esta página.');
    assert.equal(await page.locator('#book-lab').isVisible(), false);
    assert.equal(await page.locator('#book-lab').getAttribute('src'), null);
    assert.equal(await page.locator('#book-notice').isVisible(), false);

    await enterPage(picker, '17');
    await lab.locator('#currentAlgorithm').filter({ hasText: /^addition_defined_int32$/ }).waitFor({ state: 'attached' });
    await lab.locator('#startButton:enabled').waitFor();
    assert.doesNotMatch(await lab.locator('#hg-right-y').innerText(), /2147483646/);

    await enterPage(picker, '28');
    await page.getByRole('button', { name: /Tamaños de órbita de generadores/ }).click();
    assert.match(await page.locator('#book-notice').innerText(), /todavía no está disponible/);
    assert.equal(await page.locator('#book-lab').isVisible(), false);

    await splitView.click();
    await enterPage(picker, '24');
    assert.equal(await page.locator('input[type=file]').count(), 0);
    assert.equal(await pdf.isVisible(), true);
    await page.getByRole('button', { name: 'circular', exact: true }).click();
    await lab.locator('#currentAlgorithm').filter({ hasText: /^circular$/ }).waitFor({ state: 'attached' });
    await lab.locator('#startButton:enabled').waitFor();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(new URL('/eop/?page=26&impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.getByRole('group', { name: 'Algorithms on this page' }).count(), 0);
    await page.getByRole('button', { name: 'View code' }).click();
    await page.getByRole('button', { name: 'Show all algorithms on this page' }).click();
    const pageAlgorithms = page.getByRole('dialog', { name: 'Algorithms on this page' });
    await pageAlgorithms.getByRole('button', { name: 'convergent_point_guarded' }).waitFor();
    await pageAlgorithms.getByRole('button', { name: 'Close algorithm list' }).click();
    assert.equal(await picker.inputValue(), '26');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.getByRole('button', { name: 'View PDF' }).click();
    assert.equal(await layout.getAttribute('data-mobile-view'), 'pdf');
    assert.equal(await pdf.isVisible(), true);
    assert.equal(await picker.inputValue(), '26');
  } finally {
    await browser.close();
  }
});

test('the blog home and lab link to the reader in their own language', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    for (const [path, reader, label] of [
      ['/', '/eop/', 'Interactive Elements of Programming'],
      ['/inicio/', '/eop/es/', 'Elements of Programming interactivo'],
      ['/', '/eop/', 'Interactive EoP'],
      ['/inicio/', '/eop/es/', 'EoP interactivo'],
      ['/algorithms/', '/eop/', 'Interactive EoP'],
      ['/algorithms-catalog/', '/eop/', 'Interactive EoP'],
      ['/algoritmos/', '/eop/es/', 'EoP interactivo'],
    ]) {
      await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
      const link = page.locator(`a[href="${reader}"]`).filter({ hasText: label });
      await link.waitFor({ state: 'visible' });
    }
  } finally {
    await browser.close();
  }
});

test('the reader navigates all twelve chapters and the complete PDF', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    await page.goto(new URL('/eop/?page=95&impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    const chapters = page.getByRole('dialog', { name: 'Chapters and sections' });
    const picker = page.locator('#book-page');
    const pdf = page.locator('.book-pdf-page[aria-current=page] iframe');
    const lab = page.frameLocator('#book-lab');
    await page.getByRole('button', { name: 'all', pressed: true, exact: true }).waitFor();
    await lab.locator('#startButton:enabled').waitFor();
    await page.getByRole('button', { name: 'Chapters', exact: true }).click();
    assert.equal(await chapters.locator('button[aria-current]').getAttribute('data-chapter-page'), '87');
    assert.equal(await chapters.locator('[data-chapter-page]').count(), 18);
    assert.equal(await chapters.locator('#book-page').count(), 0);
    await chapters.getByRole('button', { name: 'Close chapters' }).click();
    assert.equal(await picker.inputValue(), '95');
    await enterPage(picker, '266');
    assert.equal(await picker.evaluate(input => input.validity.customError), true);
    assert.equal(new URL(page.url()).searchParams.get('page'), '95');
    await enterPage(picker, 'XIV');
    assert.equal(await picker.inputValue(), 'xiv');
    assert.match(await pdf.getAttribute('src'), /#page=14&/);

    for (const start of [1, 15, 29, 47, 63, 87, 113, 131, 147, 167, 189, 207]) {
      await jumpToChapter(page, String(start));
      assert.equal(await picker.inputValue(), String(start));
      assert.match(await pdf.getAttribute('src'), new RegExp(`#page=${start + 14}&`));
    }
    assert.equal(await page.locator('#book-lab').isVisible(), false);
    await enterPage(picker, '208');
    await page.getByRole('button', { name: 'pair ordering Pending', pressed: true, exact: true }).waitFor();
    assert.equal(await page.locator('#book-notice').innerText(), 'This algorithm is not available in the lab yet.');

    await jumpToChapter(page, '189');
    await page.getByRole('button', { name: 'partitioned_at_point', pressed: true }).waitFor();
    await lab.locator('#startButton:enabled').waitFor();

    await jumpToChapter(page, '-13');
    assert.equal(await picker.inputValue(), 'i');
    assert.match(await pdf.getAttribute('src'), /#page=1&/);
    assert.equal(await page.getByRole('button', { name: 'Previous page' }).isDisabled(), true);
    await enterPage(picker, '265');
    await page.getByRole('button', { name: 'Chapters', exact: true }).click();
    assert.equal(await chapters.locator('button[aria-current]').getAttribute('data-chapter-page'), '247');
    await chapters.getByRole('button', { name: 'Close chapters' }).click();
    assert.match(await pdf.getAttribute('src'), /#page=279&/);
    assert.equal(await page.getByRole('button', { name: 'Next page' }).isDisabled(), true);
    assert.ok(await page.locator('#book-pdf-stage iframe').count() <= 3);
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await picker.inputValue(), '265');
  } finally {
    await browser.close();
  }
});

test('the navigator finds algorithms by name and selects them on their page', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(new URL('/eop/es/?impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    page.setDefaultTimeout(5000);
    const open = page.getByRole('button', { name: 'Buscar algoritmo', exact: true });
    const dialog = page.getByRole('dialog', { name: 'Catálogo de algoritmos' });
    await open.click();
    assert.ok(await dialog.locator('.catalog-card').count() > 0);
    assert.equal(await dialog.locator('#book-page').count(), 0);
    const close = dialog.getByRole('button', { name: 'Cerrar catálogo' });
    assert.equal(await close.evaluate(button => button === document.activeElement), true);
    const search = dialog.getByRole('searchbox', { name: 'Buscar por nombre' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await search.fill('missing-algorithm-123');
    await dialog.getByText('No se encontraron algoritmos.').waitFor();
    await search.fill('upper bound n');
    await search.press('Enter');
    await dialog.waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'upper_bound_n', pressed: true, exact: true }).waitFor();
    const lab = page.frameLocator('#book-lab');
    await lab.locator('#startButton:enabled').waitFor();
    assert.equal(await lab.locator('#currentAlgorithm').innerText(), 'upper_bound_n');
    assert.equal(await page.locator('#book-page').inputValue(), '106');

    await open.click();
    await search.fill('bifurcate_compare_nonempty');
    await dialog.getByRole('button', { name: /Pendiente.*bifurcate_compare_nonempty/ }).click();
    await page.locator('#book-notice').waitFor();
    assert.equal(await page.locator('#book-page').inputValue(), '128');
    for (const [query, label, bookPage] of [
      ['2.5', 'Tamaños de órbita de generadores', '28'],
      ['orbitas con acciones', 'Órbitas con acciones', '28'],
      ['proyecto 2.1', 'Detección de ciclos', '28'],
      ['especializaciones para enteros', 'Especializaciones para enteros', '38'],
      ['variantes con acumulacion', 'Variantes con acumulación', '44'],
      ['proyecto 3.2', 'Sucesiones de recurrencia lineal', '45'],
      ['proyecto 4.2', 'Ordenamiento y fusión estables', '58'],
      ['comparacion de tres vias', 'Comparación de tres vías', '61'],
      ['proyecto 6.2', 'Búsqueda de subsecuencias', '110'],
      ['proyecto 7.1', 'Algoritmos para coordenadas bifurcadas', '121'],
      ['proyecto 7.2', 'Iterador para coordenadas bifurcadas', '121'],
      ['proyecto 7.3', 'Estructura de coordenadas y comparaciones', '129'],
      ['proyecto 8.1', 'Comparación de árboles mediante rotaciones', '146'],
      ['proyecto 9.1', 'Copia optimizada con algoritmos abstractos', '162'],
      ['proyecto 10.1', 'Selección adaptativa de rotación', '186'],
      ['proyecto 10.2', 'Biblioteca de reordenamientos por posición', '186'],
      ['proyecto 11.1', 'Biblioteca de ordenamiento por componentes', '205'],
      ['proyecto 12.2', 'Interfaces para secuencias dinámicas', '220'],
      ['proyecto 12.3', 'Biblioteca de secuencias dinámicas', '220'],
      ['proyecto 12.5', 'Biblioteca basada en tipos subyacentes', '223'],
    ]) {
      await open.click();
      await search.fill(query);
      await dialog.getByRole('button', { name: new RegExp(`pág\\. ${bookPage} · Cap\\. [0-9]+ · (?:Ejercicio|Proyecto) [0-9.]+ · Pendiente.*${label}`) }).click();
      await page.getByRole('button', { name: `${label} Pendiente`, pressed: true, exact: true }).waitFor();
      assert.equal(await page.locator('#book-page').inputValue(), bookPage);
      await page.locator('#book-notice').waitFor();
    }
    await open.click();
    await search.fill('find_subsequence_n_naive_1');
    await dialog.getByRole('button', { name: 'pág. 110 · Cap. 6 · Proyecto 6.2 find_subsequence_n_naive_1', exact: true }).click();
    await lab.locator('#startButton:enabled').waitFor();
    assert.equal(await lab.locator('#currentAlgorithm').innerText(), 'find_subsequence_n_naive_1');
    await open.click();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await open.evaluate(button => button === document.activeElement), true);
  } finally {
    await browser.close();
  }
});

test('the book catalog filters projects and exercises alongside the search query', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (const [path, open, searchLabel, all, projects, exercises, chapterLabel] of [
      ['/eop/es/', 'Buscar algoritmo', 'Buscar por nombre', 'Todos', 'Proyectos', 'Ejercicios', 'Cap.'],
      ['/eop/', 'Find algorithm', 'Search by name', 'All', 'Projects', 'Exercises', 'Ch.'],
    ]) {
      await page.goto(new URL(path + '?cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: open, exact: true }).click();
      const dialog = page.locator('#book-algorithms');
      const search = dialog.getByRole('searchbox', { name: searchLabel });
      const ordinary = dialog.getByRole('button', { name: /^(?:pág|p)\. \d+ collision_point$/ });
      const pendingProject = dialog.getByRole('button', { name: /Pro(?:ject|yecto) 2\.1/i });
      const exampleProject = dialog.getByRole('button', { name: /find_subsequence_n_naive_1$/ });
      const pendingExercise = dialog.getByRole('button', { name: /(?:Ejercicio|Exercise) 2\.5 ·/ });
      const exampleExercise = dialog.getByRole('button', { name: /median_5_adaptive$/ });

      async function checkBookOrder() {
        const metadata = await dialog.locator('.catalog-category').allTextContents();
        const pages = metadata.map(detail => Number(detail.match(/^p(?:ág)?\. (\d+) ·/)?.[1]));
        assert.ok(pages.length > 0 && pages.every(Number.isInteger));
        assert.deepEqual(pages, [...pages].sort((left, right) => left - right));
        for (const detail of metadata) {
          assert.ok(detail.includes(' · ' + chapterLabel + ' '));
          const chapter = detail.match(/ (\d+) · (?:Proyecto|Project|Ejercicio|Exercise) (\d+)\.\d+/);
          assert.ok(chapter);
          assert.equal(chapter[1], chapter[2]);
        }
        const titles = await dialog.locator('.catalog-name').allTextContents();
        assert.ok(titles.every(title => !/^(?:(?:Project|Proyecto) )?\d+\.\d+ ·/.test(title)));
      }

      assert.equal(await dialog.getByRole('button', { name: all, exact: true }).getAttribute('aria-pressed'), 'true');
      await ordinary.waitFor();
      await dialog.getByRole('button', { name: projects, exact: true }).click();
      await pendingProject.waitFor();
      await exampleProject.waitFor();
      await checkBookOrder();
      assert.equal(await pendingExercise.count(), 0);
      assert.equal(await ordinary.count(), 0);

      await search.fill('median_5_adaptive');
      assert.equal(await exampleExercise.count(), 0);
      await dialog.getByRole('button', { name: exercises, exact: true }).click();
      await exampleExercise.waitFor();
      assert.equal(await search.inputValue(), 'median_5_adaptive');
      await search.clear();
      await pendingExercise.waitFor();
      await checkBookOrder();
      assert.equal(await pendingProject.count(), 0);
      assert.equal(await ordinary.count(), 0);
      await dialog.getByRole('button', { name: all, exact: true }).click();
      await ordinary.waitFor();
    }
  } finally {
    await browser.close();
  }
});

test('lab controls keep split view and empty toolbar space expands the lab', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
    await page.goto(new URL('/eop/?page=95&snippet=all&impl=cpp', base).href, { waitUntil: 'domcontentloaded' });
    const layout = page.locator('.reader-layout');
    const lab = page.frameLocator('#book-lab');
    const start = lab.locator('#startButton:enabled');
    const step = lab.locator('#stepButton:enabled');
    const checkSplit = async () => assert.equal(await layout.getAttribute('data-view'), 'split');

    await start.waitFor();
    await lab.getByRole('button', { name: 'Copy code' }).click();
    await checkSplit();
    const help = lab.locator('.lab-help');
    await help.locator('summary').click();
    assert.equal(await help.getAttribute('open'), '');
    await checkSplit();
    await help.locator('summary').click();

    await lab.getByRole('button', { name: 'TypeScript', exact: true }).click();
    await lab.getByRole('button', { name: 'TypeScript', exact: true, pressed: true }).waitFor();
    await checkSplit();
    await lab.getByRole('button', { name: 'C++', exact: true }).click();
    await lab.getByRole('button', { name: 'C++', exact: true, pressed: true }).waitFor();
    await checkSplit();
    const dependencies = lab.getByRole('checkbox', { name: 'Show and step into dependencies' });
    await dependencies.check();
    await lab.locator('#codeHighlightPre[aria-label="Code with dependencies"]').waitFor();
    await checkSplit();

    await start.click();
    await step.waitFor();
    await checkSplit();
    assert.equal(await step.evaluate(button => button === document.activeElement), false);
    await step.click();
    const mark = lab.locator('#codeHighlight mark');
    await mark.waitFor();
    assert.deepEqual(await mark.evaluate(node => {
      const style = getComputedStyle(node);
      return [style.borderBottomWidth, style.textDecorationLine, style.backgroundColor];
    }), ['0px', 'none', 'rgba(177, 237, 128, 0.27)']);
    await checkSplit();
    await lab.locator('#restartButton:enabled').click();
    await step.waitFor();
    await checkSplit();
    await lab.locator('#editButton:enabled').click();
    await start.waitFor();
    await checkSplit();

    await start.press('Enter');
    await step.waitFor();
    assert.deepEqual(await step.evaluate(button => {
      const style = getComputedStyle(button);
      return [button === document.activeElement, style.outlineStyle, style.boxShadow];
    }), [true, 'none', 'rgb(53, 93, 43) 0px 0px 0px 2px inset']);
    await checkSplit();

    await lab.locator('.lab-toolbar').click({ position: { x: 2, y: 2 } });
    assert.equal(await layout.getAttribute('data-view'), 'lab');
  } finally {
    await browser.close();
  }
});

test('page navigation selects the first entry and pointer selections use only the fill', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/eop/es/?page=44&impl=ts', base).href, { waitUntil: 'domcontentloaded' });
    const entries = page.locator('#book-examples [data-entry]');
    const selected = page.locator('#book-examples [aria-pressed="true"]');
    const picker = page.locator('#book-page');
    assert.match(await selected.innerText(), /Variantes con acumulación/);
    assert.equal(await entries.first().getAttribute('aria-pressed'), 'true');

    const fibonacci = page.locator('#book-examples [data-entry="draft:fibonacci"]');
    await fibonacci.click();
    assert.equal(await fibonacci.getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await fibonacci.evaluate(button => {
      const style = getComputedStyle(button);
      return [style.backgroundColor, style.outlineStyle];
    }), ['rgb(29, 42, 35)', 'none']);

    await page.getByRole('button', { name: 'Página anterior' }).click();
    assert.equal(await picker.inputValue(), '43');
    await page.getByRole('button', { name: 'Página siguiente' }).click();
    assert.equal(await picker.inputValue(), '44');
    assert.match(await selected.innerText(), /Variantes con acumulación/);
    assert.equal(await entries.first().getAttribute('aria-pressed'), 'true');

    await fibonacci.focus();
    await page.keyboard.press('Enter');
    assert.equal(await fibonacci.getAttribute('aria-pressed'), 'true');
    assert.equal(await fibonacci.evaluate(button => getComputedStyle(button).outlineWidth), '1px');
  } finally {
    await browser.close();
  }
});

test('algorithm arrows visit listings, exercises and projects in page order', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 720 } });
    await page.goto(new URL('/eop/es/?page=16&impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    const previous = page.getByRole('button', { name: 'Algoritmo anterior' });
    const next = page.getByRole('button', { name: 'Algoritmo siguiente' });
    const picker = page.locator('#book-page');
    const position = page.locator('#book-algorithm-position');
    const selected = page.locator('#book-examples [aria-pressed="true"]');
    const stage = page.locator('#book-pdf-stage');

    assert.equal(await previous.isDisabled(), true);
    assert.equal(await position.textContent(), '1/3');
    const scrollOnPage16 = await stage.evaluate(element => (element.scrollTop += 12));
    for (const [button, bookPage, expectedPosition, name] of [
      [next, '16', '2/3', /euclidean_norm\(x, y\)/],
      [next, '16', '3/3', /euclidean_norm\(x, y, z\)/],
      [next, '17', '1/1', /Suma de 32 bits/],
      [next, '18', '1/1', /power_unary/],
      [next, '19', '1/2', /orbit_reachable$/],
      [next, '19', '2/2', /orbit_reachable_nonempty/],
      [next, '21', '1/1', /collision_point/],
      [next, '22', '2/2', /terminating/],
      [previous, '21', '1/1', /collision_point/],
    ]) {
      await button.click();
      assert.equal(await picker.inputValue(), bookPage);
      assert.equal(await position.textContent(), expectedPosition);
      assert.match(await selected.textContent(), name);
      if (bookPage === '16') assert.equal(await stage.evaluate(element => element.scrollTop), scrollOnPage16);
    }

    await picker.fill('28');
    await picker.press('Enter');
    assert.match(await selected.textContent(), /Tamaños de órbita de generadores/);
    await next.click();
    assert.equal(await picker.inputValue(), '28');
    assert.match(await selected.textContent(), /Órbitas con acciones/);
    await next.click();
    assert.equal(await picker.inputValue(), '28');
    assert.match(await selected.textContent(), /Detección de ciclos/);
    await next.click();
    assert.equal(await picker.inputValue(), '31');
    assert.match(await selected.textContent(), /power_left_associated/);
    await previous.click();
    assert.equal(await picker.inputValue(), '28');
    assert.match(await selected.textContent(), /Detección de ciclos/);

    assert.equal(await page.getByRole('button', { name: 'Ver código' }).isVisible(), true);
    assert.ok(await page.locator('.book-toolbar').evaluate(element => element.scrollWidth <= element.clientWidth));
    await page.getByRole('button', { name: 'Página siguiente' }).click();
    assert.equal(await picker.inputValue(), '29');
    assert.equal(await position.textContent(), 'Alg.');
    await picker.fill('224');
    await picker.press('Enter');
    assert.equal(await next.isDisabled(), true);
    await previous.click();
    assert.equal(await picker.inputValue(), '223');
    assert.match(await selected.textContent(), /Biblioteca basada en tipos subyacentes/);
  } finally {
    await browser.close();
  }
});

test('lab references link to the corresponding edition and printed page', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    for (const [path, expected] of [
      ['/algorithms/?snippet=for_each', '/eop/?page=94'],
      ['/algoritmos/?snippet=lower_bound_n', '/eop/es/?page=105'],
      ['/algorithms/?snippet=polynomial_value', 'https://www.fm2gp.com/code/ch08.h'],
    ]) {
      await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
      const link = page.locator('.editor-references a').first();
      assert.equal(await link.getAttribute('href', { timeout: 10000 }), expected);
    }
    await page.goto(new URL('/algorithms/?snippet=for_each', base).href, { waitUntil: 'domcontentloaded' });
    await page.locator('.editor-references a').click();
    assert.equal(new URL(page.url()).searchParams.get('page'), '94');
    await page.getByRole('button', { name: 'for_each', exact: true }).waitFor();
  } finally {
    await browser.close();
  }
});

test('split view keeps both headers on one row and opens overflowing algorithms', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/eop/?page=200&impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    const examples = page.locator('#book-examples');
    await examples.getByRole('button', { name: 'merge_n_with_buffer' }).waitFor();
    const pdfToolbar = page.locator('.book-toolbar');
    const initial = await pdfToolbar.boundingBox();
    assert.equal((await examples.boundingBox()).height, initial.height);
    assert.equal((await examples.boundingBox()).y, initial.y);
    const more = examples.getByRole('button', { name: 'Show all algorithms on this page' });
    assert.equal(await more.isVisible(), false);

    await page.setViewportSize({ width: 960, height: 900 });
    await enterPage(page.locator('#book-page'), '99');
    await more.waitFor();
    const algorithmToolbar = await examples.boundingBox();
    const pdf = await pdfToolbar.boundingBox();
    assert.equal(algorithmToolbar.height, initial.height);
    assert.equal(algorithmToolbar.height, pdf.height);
    assert.equal(algorithmToolbar.y, pdf.y);
    assert.equal(await examples.evaluate(element => element.scrollWidth <= element.clientWidth), true);
    assert.equal(await pdfToolbar.evaluate(element => element.scrollWidth <= element.clientWidth), true);

    await more.click();
    const dialog = page.getByRole('dialog', { name: 'Algorithms on this page' });
    assert.deepEqual(await dialog.locator('[data-entry]').allTextContents(), await examples.locator('[data-entry]').allTextContents());
    await dialog.getByRole('button', { name: 'reduce_n_projected', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    await examples.getByRole('button', { name: 'reduce_n_projected', exact: true, pressed: true }).waitFor();
    assert.equal((await examples.boundingBox()).height, initial.height);
  } finally {
    await browser.close();
  }
});

test('PDF text search finds phrases across the book and jumps to the printed page', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/eop/es/?page=21&impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    const open = page.getByRole('button', { name: 'Buscar en el PDF', exact: true });
    await open.click();
    const dialog = page.getByRole('dialog', { name: 'Buscar en el PDF' });
    const query = dialog.getByRole('searchbox', { name: 'Palabra o frase' });
    await query.fill('xyznonexistenttext123');
    await query.press('Enter');
    await dialog.getByRole('status').filter({ hasText: 'No se encontraron coincidencias.' }).waitFor();
    await query.fill('TRANSFORMATIONS AND THEIR ORBITS');
    await query.press('Enter');
    await dialog.getByRole('button', { name: /^Página 15 / }).waitFor();
    await query.fill('merge_n_with_buffer');
    await query.press('Enter');
    await dialog.getByRole('button', { name: /^Página 200 / }).click();
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#book-page').inputValue(), '200');
    assert.match(await page.locator('.book-pdf-page[aria-current=page] iframe').getAttribute('src'), /#page=214&/);
    await page.getByRole('button', { name: 'merge_n_with_buffer', pressed: true }).waitFor();
    await open.click();
    assert.equal(await query.inputValue(), 'merge_n_with_buffer');
    await query.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  } finally {
    await browser.close();
  }
});

test('the mobile reader renders the current PDF page and advances it with the arrows', async () => {
  const browser = process.env.EOP_MOBILE_WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    });
    const origin = new URL(base);
    const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
    const expectedPdf = localPreview ? new URL('/__eop-dev.pdf', base).href : officialPdf;
    const download = page.waitForResponse(response => response.url() === expectedPdf && response.ok());
    await page.goto(new URL('/eop/es/?page=21&impl=ts&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('#book-pdf-stage iframe').count(), 0);
    const sheet = page.locator('.book-pdf-page[aria-current=page]');
    const canvas = sheet.locator('canvas[data-rendered="true"]');
    const fetchedPdf = await download;
    assert.match((await fetchedPdf.allHeaders())['content-type'], /^application\/pdf/);
    await canvas.waitFor();
    assert.equal(await sheet.getAttribute('data-page'), '21');
    assert.ok((await canvas.boundingBox()).width > (await sheet.boundingBox()).width * 1.14);
    assert.equal(await page.locator('#book-pdf-stage').evaluate(node => node.scrollWidth <= node.clientWidth), true);
    const first = await canvas.evaluate(element => element.toDataURL());
    await page.getByRole('button', { name: 'Página siguiente' }).click();
    await canvas.waitFor();
    assert.equal(await sheet.getAttribute('data-page'), '22');
    assert.equal(await page.locator('#book-page').inputValue(), '22');
    assert.notEqual(await canvas.evaluate(element => element.toDataURL()), first);
    assert.equal(await page.locator('#book-official').getAttribute('href'), officialPdf + '#page=36');
    await page.getByRole('button', { name: 'Ver código' }).click();
    await page.getByRole('button', { name: 'terminating', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Ver PDF' }).click();
    await page.getByRole('button', { name: 'Página anterior' }).click();
    await canvas.waitFor();
    assert.equal(await sheet.getAttribute('data-page'), '21');
    assert.equal(await canvas.evaluate(element => element.toDataURL()), first);
    await enterPage(page.locator('#book-page'), '200');
    await canvas.waitFor();
    assert.equal(await sheet.getAttribute('data-page'), '200');
    await page.getByRole('button', { name: 'Ver código' }).click();
    await page.getByRole('button', { name: 'merge_n_with_buffer', exact: true }).waitFor();
  } finally {
    await browser.close();
  }
});

test('mobile switching shows one full-width panel and preserves the PDF and the running lab', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await page.goto(new URL('/eop/es/?page=94&snippet=find_if&impl=ts&cpp=manual', base).href);
    const book = page.locator('#book-panel');
    const analyzer = page.locator('#lab-panel');
    const pdfStage = page.locator('#book-pdf-stage');
    const pdfPage = book.locator('.book-pdf-page[aria-current=page]');
    const toggle = page.locator('#book-toggle-view');
    const lab = page.frameLocator('#book-lab');
    const next = lab.locator('#stepButton:enabled');
    const mark = lab.locator('#codeHighlight mark');

    await pdfPage.waitFor();
    assert.equal(await toggle.innerText(), 'Ver código');
    assert.equal(await page.locator('.reader-views').isVisible(), false);
    const peeks = await page.locator('.reader-view-peek').all();
    for (const peek of peeks) assert.equal(await peek.isVisible(), false);
    assert.equal(await analyzer.isVisible(), false);
    assert.equal((await book.boundingBox()).width, 390);
    const position = await pdfStage.evaluate(stage => {
      stage.scrollTop += 30;
      return stage.scrollTop;
    });

    await toggle.click();
    assert.equal(await toggle.innerText(), 'Ver PDF');
    assert.equal(await book.isVisible(), false);
    assert.equal((await analyzer.boundingBox()).width, 390);
    await lab.locator('#startButton:enabled').click();
    await next.click();
    const checkpoint = await mark.textContent();
    await toggle.click();
    assert.equal(await analyzer.isVisible(), false);
    assert.equal(await pdfPage.getAttribute('data-page'), '94');
    assert.equal(await pdfStage.evaluate(stage => stage.scrollTop), position);
    await page.getByRole('button', { name: 'Página siguiente' }).click();
    assert.equal(await pdfPage.getAttribute('data-page'), '95');

    await toggle.click();
    await next.waitFor();
    assert.equal(await lab.locator('#currentAlgorithm').innerText(), 'find_if');
    assert.equal(await mark.textContent(), checkpoint);
    await next.click();
    assert.notEqual(await mark.textContent(), checkpoint);

    await page.setViewportSize({ width: 844, height: 390 });
    assert.equal(await toggle.innerText(), 'Ver PDF');
    assert.equal(await page.locator('.reader-views').isVisible(), false);
    assert.equal(await book.isVisible(), false);
    assert.equal((await analyzer.boundingBox()).width, 844);
  } finally {
    await browser.close();
  }
});

test('the mobile page selector shows one line and opens the complete list when needed', async () => {
  const browser = process.env.EOP_MOBILE_WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 844 }, isMobile: true, hasTouch: true });
    await page.goto(new URL('/eop/es/?page=95&snippet=all&impl=ts&cpp=manual', base).href);
    await page.getByRole('button', { name: 'Ver código' }).tap();
    const row = page.locator('#book-examples');
    const more = row.getByRole('button', { name: 'Ver todos los algoritmos de la página' });
    const dialog = page.getByRole('dialog', { name: 'Algoritmos de la página' });
    const allEntries = row.locator('[data-entry]');
    const visibleEntries = row.locator('[data-entry]:not([hidden])');
    await more.waitFor();
    const narrowCount = await visibleEntries.count();
    assert.ok(narrowCount > 0 && narrowCount < await allEntries.count());
    assert.equal(await row.locator('[data-entry="some"]').isVisible(), false);
    assert.equal(await row.evaluate(element => {
      const buttons = [...element.querySelectorAll('button:not([hidden])')];
      return new Set(buttons.map(button => button.getBoundingClientRect().top)).size === 1 &&
        element.scrollWidth <= element.clientWidth;
    }), true);

    await more.tap();
    await dialog.waitFor();
    assert.deepEqual(
      await dialog.locator('[data-entry]').allTextContents(),
      await allEntries.allTextContents(),
    );
    await dialog.getByRole('button', { name: 'some', exact: true }).tap();
    await dialog.waitFor({ state: 'hidden' });
    await row.getByRole('button', { name: 'some', exact: true, pressed: true }).waitFor();
    const lab = page.frameLocator('#book-lab');
    await lab.locator('#currentAlgorithm').filter({ hasText: /^some$/ }).waitFor({ state: 'attached' });
    assert.equal(await page.locator('#book-page').inputValue(), '95');

    await page.setViewportSize({ width: 700, height: 844 });
    await page.waitForFunction(count =>
      document.querySelectorAll('#book-examples [data-entry]:not([hidden])').length > count, narrowCount);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('[data-reader-view="lab"]').click();
    await more.waitFor({ state: 'hidden' });
    assert.equal(await visibleEntries.count(), await allEntries.count());

    await page.setViewportSize({ width: 320, height: 844 });
    await page.getByRole('button', { name: 'Ver PDF' }).tap();
    await enterPage(page.locator('#book-page'), '200');
    await page.getByRole('button', { name: 'Ver código' }).tap();
    await row.getByRole('button', { name: 'merge_n_with_buffer', exact: true }).waitFor();
    assert.equal(await more.isVisible(), false);
  } finally {
    await browser.close();
  }
});

test('the reader header stays compact on desktop and mobile', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 720 } });
    for (const [path, language, short] of [
      ['/eop/', 'Español', 'ES'],
      ['/eop/es/', 'English', 'EN'],
    ]) {
      await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
      const header = page.locator('.reader-header');
      const toolbar = page.locator('.book-toolbar');
      const title = header.getByRole('button', { name: short === 'ES' ? 'Interactive EoP' : 'EoP interactivo', exact: true });
      assert.equal(await title.getAttribute('title'), 'Elements of Programming');
      assert.equal((await title.innerText()).trim(), 'EoP');
      assert.equal((await header.getByRole('link', { name: language }).innerText()).trim(), short);
      assert.equal(await header.locator('#book-toggle-view').innerText(), short === 'ES' ? 'View code' : 'Ver código');
      assert.ok((await header.boundingBox()).height <= 42);
      assert.ok((await toolbar.boundingBox()).height <= 45);
      assert.ok((await page.locator('#book-pdf-stage').boundingBox()).y <= 95);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await title.click();
      const about = page.getByRole('dialog', { name: /About Interactive EoP|Acerca de EoP interactivo/ });
      await about.waitFor();
      assert.match(await about.innerText(), /Alexander Stepanov.*Paul McJones/);
      assert.match(await about.innerText(), /Fernando Pelliccioni/);
      assert.equal(await about.getByRole('link').getAttribute('href'), 'https://elementsofprogramming.com/');
      assert.ok((await about.boundingBox()).width <= 304);
      await page.keyboard.press('Escape');
      await about.waitFor({ state: 'hidden' });
    }

    for (const width of [831, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(new URL('/eop/es/', base).href, { waitUntil: 'domcontentloaded' });
      const header = page.locator('.reader-header');
      await header.getByRole('heading', { name: 'EoP interactivo' }).waitFor();
      assert.equal(await header.getByRole('link', { name: 'Inicio de Components Programming' }).getAttribute('href'), '/inicio/');
      assert.equal(await header.getByRole('link', { name: 'English' }).innerText(), 'EN');
      assert.ok(await header.getByRole('group', { name: 'Vista del lector' }).isVisible());
      assert.equal(await header.locator('#book-toggle-view').isVisible(), false);
      assert.ok((await header.boundingBox()).height <= 54);
      assert.ok((await page.locator('.reader-layout').boundingBox()).y <= 66);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await header.getByRole('button', { name: 'EoP interactivo', exact: true }).click();
      const about = page.getByRole('dialog', { name: 'Acerca de EoP interactivo' });
      await about.getByRole('link', { name: 'Sitio oficial del libro' }).waitFor();
      await about.getByRole('button', { name: 'Cerrar', exact: true }).click();
      await about.waitFor({ state: 'hidden' });
    }
  } finally {
    await browser.close();
  }
});

test('the official embed uses the book homepage and detects the host after switching languages', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const markup = await readFile(new URL('../../docs/eop-embed/index.html', import.meta.url), 'utf8');
    const readerOrigin = 'https://componentsprogramming.com';
    if (new URL(base).origin !== readerOrigin) {
      await page.route(readerOrigin + '/**', async route => {
        const { pathname, search } = new URL(route.request().url());
        const response = await page.request.get(new URL(pathname + search, base).href);
        await route.fulfill({ response });
      });
    }
    await page.addInitScript(() => {
      window.addEventListener('message', event => {
        if (event.source === window.parent && event.data === 'interactive-eop:official-host') {
          document.documentElement.dataset.embedHostReply = event.origin;
        }
      });
    });
    for (const host of ['https://elementsofprogramming.com', 'https://www.elementsofprogramming.com', 'https://example.com']) {
      const url = host + '/eop-embed-test/';
      await page.route(url, route => route.fulfill({ contentType: 'text/html', body: markup }));
      await page.goto(url);
      assert.equal(await page.locator('footer').count(), 0);
      const frame = page.frameLocator('iframe');
      await frame.locator('html[data-embed-host-reply]').waitFor();
      const official = host !== 'https://example.com';
      await frame.locator('#eop-reader[data-reader-host="' + (official ? 'elements-of-programming' : 'components-programming') + '"]').waitFor();
      const logo = frame.locator('#book-brand-link');
      assert.equal(await logo.getAttribute('href'), official ? host + '/' : '/');

      if (official) {
        await frame.getByRole('link', { name: 'Español' }).click();
        await frame.locator('html[lang="es"] #eop-reader[data-reader-host="elements-of-programming"]').waitFor();
        assert.equal(await logo.getAttribute('href'), host + '/');
      }
    }
  } finally {
    await browser.close();
  }
});
