import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.LAB_BROWSER_URL ?? 'https://componentsprogramming.com';

test('C++ find_if steps through the example and algorithm using standard lab helpers', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/algoritmos/?pilot=cpp', base).href, { waitUntil: 'domcontentloaded' });
    const start = page.locator('#startButton:enabled');
    await start.waitFor();
    const source = await page.locator('#codeArea').inputValue();
    assert.doesNotMatch(source, /lab::|checkpoint|visualizer/);
    assert.match(source, /^void run\(\) \{$/m);
    await start.click();
    const step = page.locator('#stepButton');
    const highlighted = page.locator('#codeHighlight mark');
    await step.waitFor();
    const next = async expected => {
      await step.click();
      assert.equal(await highlighted.innerText(), expected);
    };
    await next('int const data[] = {1, 3, 8, 5, 6};');
    assert.deepEqual(await highlighted.evaluate(mark => {
      const style = getComputedStyle(mark);
      return [style.borderBottomWidth, style.textDecorationLine, style.backgroundColor];
    }), ['0px', 'none', 'rgba(177, 237, 128, 0.27)']);
    await next('auto const [f, l] = rng(data);');
    await page.locator('svg [data-copy-value="data"]').getByText('8', { exact: true }).waitFor();
    await next('auto const result = find_if(f, l, even);');
    await next('while (f != l && !p(source(f)))');
    await next('f = successor(f);');
    assert.match(await page.locator('#hg-right-b-b-data').inputValue(), /even\(1\)/);
    for (let i = 0; i < 10 && await step.isEnabled(); ++i) await step.click();
    assert.equal(await step.isEnabled(), false);
    assert.equal(await page.locator('#loadError').isVisible(), false);
    await page.locator('#sequence').getByText('result', { exact: true }).waitFor();
    assert.equal(await page.locator('#hg-right-y').innerText(), '');
  } finally {
    await browser.close();
  }
});

test('the standalone lab switches the same example between TypeScript and C++', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/algorithms/?snippet=find_if&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    const editor = page.locator('#codeArea');
    const languages = page.getByRole('group', { name: 'Implementation language' });
    await languages.getByRole('button', { name: 'TypeScript', pressed: true }).waitFor();
    assert.match(await editor.inputValue(), /function find_if/);
    await languages.getByRole('button', { name: 'C++', exact: true }).click();
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    assert.match(await editor.inputValue(), /void run\(\)/);
    assert.equal(await editor.getAttribute('readonly'), null);
    assert.equal(new URL(page.url()).searchParams.get('impl'), 'cpp');
    assert.equal(new URL(page.url()).searchParams.get('snippet'), 'find_if');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    const citation = page.locator('.editor-references a').filter({ hasText: 'Elements of Programming' });
    assert.equal(await citation.getAttribute('href'), '/interactive-eop/?page=94&snippet=find_if&impl=cpp&cpp=manual');
    const cpp = await editor.inputValue();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    assert.equal(await editor.evaluate(node => node === document.activeElement), true);
    await editor.press('Control+Home');
    await editor.pressSequentially('// ');
    await languages.getByRole('button', { name: 'TypeScript' }).click();
    await page.getByRole('button', { name: 'Keep my code' }).click();
    await page.keyboard.press('Escape');
    assert.equal(await editor.inputValue(), '// ' + cpp);
    assert.equal(new URL(page.url()).searchParams.get('impl'), 'cpp');
    await languages.getByRole('button', { name: 'TypeScript' }).click();
    await page.getByRole('button', { name: 'Replace code' }).click();
    await languages.getByRole('button', { name: 'TypeScript', pressed: true }).waitFor();
    assert.match(await editor.inputValue(), /function find_if/);
    assert.equal(await editor.getAttribute('readonly'), null);
  } finally {
    await browser.close();
  }
});

test('the EoP reader keeps its page and carries the C++ preference across examples', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/eop-interactivo/?page=94&snippet=find_if&cpp=manual', base).href, { waitUntil: 'domcontentloaded' });
    const lab = page.frameLocator('#book-lab');
    const languages = lab.getByRole('group', { name: 'Lenguaje de implementación' });
    await languages.getByRole('button', { name: 'C++', exact: true }).click();
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    assert.match(await lab.locator('#codeArea').inputValue(), /void run\(\)/);
    assert.equal(await page.locator('.reader-layout').getAttribute('data-view'), 'split');
    assert.equal(await page.locator('#book-page').inputValue(), '94');
    assert.equal(new URL(page.url()).searchParams.get('impl'), 'cpp');

    const examples = page.locator('#book-examples');
    for (const name of ['find', 'find_not', 'for_each']) {
      await examples.getByRole('button', { name, exact: true }).click();
      await lab.locator('#currentAlgorithm').filter({ hasText: new RegExp('^' + name + '$') }).waitFor({ state: 'attached' });
      await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
      assert.match(await lab.locator('#codeArea').inputValue(), new RegExp('(?:I|Proc) ' + name + '\\('));
      assert.match(await lab.locator('#codeArea').inputValue(), /pre\(readable_bounded_range/);
    }
    await examples.getByRole('button', { name: 'find_if', exact: true }).click();
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    assert.equal(await page.locator('#book-page').inputValue(), '94');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    assert.equal(new URL(page.url()).searchParams.get('snippet'), 'find_if');

    await page.getByRole('button', { name: 'Página siguiente' }).click();
    await examples.getByRole('button', { name: 'count_if', exact: true }).click();
    await lab.locator('#currentAlgorithm').filter({ hasText: /^count_if$/ }).waitFor({ state: 'attached' });
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    assert.match(await lab.locator('#codeArea').inputValue(), /J count_if\(I f, I l, P p, J j\)/);
    assert.equal(await examples.getByRole('button', { name: 'count_if_basis', exact: true }).count(), 0);
    await examples.getByRole('button', { name: 'count_if_not_basis', exact: true }).click();
    await lab.locator('#currentAlgorithm').filter({ hasText: /^count_if_not_basis$/ }).waitFor({ state: 'attached' });
    const fallback = languages.getByRole('button', { name: 'C++', exact: true });
    await fallback.waitFor();
    assert.equal(await fallback.isDisabled(), true);
    assert.match(await lab.locator('#codeArea').inputValue(), /function count_if_not_basis</);
    await examples.getByRole('button', { name: 'find_if_not', exact: true }).click();
    await languages.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    assert.match(await lab.locator('#codeArea').inputValue(), /I find_if_not\(I f, I l, P const p\)/);
    await lab.locator('#startButton:enabled').click();
    const step = lab.locator('#stepButton');
    await step.waitFor();
    for (let i = 0; i < 20 && await step.isEnabled(); ++i) await step.click();
    assert.equal(await step.isEnabled(), false);
    await lab.locator('#sequence').getByText('result', { exact: true }).waitFor();
    assert.match(await lab.locator('#hg-right-b-b-data').inputValue(), /even\(7\) = false/);

    await lab.getByRole('button', { name: 'Editar', exact: true }).click();
    const editor = lab.locator('#codeArea');
    const source = await editor.inputValue();
    await page.locator('[data-reader-view="split"]').click();
    await editor.click();
    const caret = await editor.evaluate(node => node.selectionStart);
    await editor.pressSequentially('// Editado en el libro');
    assert.equal(await editor.inputValue(), source.slice(0, caret) + '// Editado en el libro' + source.slice(caret));
    assert.equal(await page.locator('.reader-layout').getAttribute('data-view'), 'split');
  } finally {
    await browser.close();
  }
});

test('the editable C++ pilot compiles in the browser and evaluates contracts quietly', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const url = new URL('/algoritmos/?snippet=find_if&impl=cpp&cpp=manual', base);
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const compilerRequests = [];
    page.context().on('request', request => {
      if (request.url().includes('/cpp-toolchain/')) compilerRequests.push(request);
    });
    await page.route('**/*', route => route.request().method() === 'GET'
      ? route.continue() : route.abort());
    await page.goto(url.href, { waitUntil: 'domcontentloaded' });
    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton');
    const step = page.locator('#stepButton');
    const error = page.locator('#loadError');
    const log = page.locator('#hg-right-b-b-data');
    const highlighted = page.locator('#codeHighlight mark');
    await page.locator('#startButton:enabled').waitFor();
    assert.equal(await editor.getAttribute('readonly'), null);
    assert.equal(compilerRequests.length, 0);
    const initial = await editor.inputValue();
    await start.click();
    await step.waitFor();
    assert.equal(compilerRequests.length, 0);
    await page.getByRole('button', { name: 'Editar', exact: true }).click();
    await editor.tap();
    const caret = await editor.evaluate(node => node.selectionStart);
    await editor.pressSequentially('// ');
    assert.equal(await editor.inputValue(), initial.slice(0, caret) + '// ' + initial.slice(caret));
    const original = initial.replace(/\n    pre\([\s\S]*?\n\{/, '\n{').replace('1, 3, 8', '1, 4, 8');
    const withContracts = (clauses) => original.replace('P const p)\n{', 'P const p)\n    ' + clauses + '\n{');
    async function run(source) {
      if (await page.locator('#editButton').isEnabled()) await page.locator('#editButton').click();
      await editor.fill(source);
      await start.click();
      await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 90000 });
      assert.ok(await step.isVisible(), await error.textContent());
      for (let i = 0; i < 16 && await step.isEnabled() && await step.isVisible(); ++i) {
        await step.click();
        await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
      }
    }

    await run(original);
    assert.equal(await error.isVisible(), false);
    assert.ok(compilerRequests.some(request => request.url().endsWith('/llvm.core.wasm')));
    assert.ok(compilerRequests.every(request => new URL(request.url()).origin === url.origin));
    await page.locator('svg [data-copy-value="data"]').getByText('4', { exact: true }).first().waitFor();
    await page.locator('#sequence').getByText('result', { exact: true }).waitFor();
    const normal = await log.inputValue();
    const counters = await page.locator('#hg-right-x-b').innerText();
    assert.match(normal, /even\(4\) = true/);
    assert.doesNotMatch(normal, /even\(8\)/);

    await run(withContracts('pre(f != l && !p(source(f)))\n    post [head = source(f)] (r: head == 1 && (r == l || p(source(r))))'));
    assert.equal(await error.isVisible(), false);
    assert.equal(await log.inputValue(), normal);
    assert.equal(await page.locator('#hg-right-x-b').innerText(), counters);
    assert.equal(await page.locator('#hg-right-y').innerText(), '');

    await run(withContracts('pre(p(source(f)))'));
    assert.match(await error.innerText(), /Precondición incumplida · línea 4/);
    assert.equal(await highlighted.textContent(), 'pre(p(source(f)))');
    assert.doesNotMatch(await log.inputValue(), /even\(/);

    await run(withContracts('post(r: !p(source(r)))'));
    assert.match(await error.innerText(), /Postcondición incumplida · línea 4/);
    assert.equal(await highlighted.textContent(), 'post(r: !p(source(r)))');
    assert.equal(await log.inputValue(), normal);

    await page.locator('#editButton').click();
    await editor.fill(original.replace('rng(data)', 'rng(does_not_exist)'));
    await start.click();
    await error.waitFor();
    assert.match(await error.innerText(), /use of undeclared identifier 'does_not_exist'/i);
    assert.equal(await step.isVisible(), false);
    assert.equal(await editor.getAttribute('readonly'), null);
  } finally {
    await browser.close();
  }
});

test('value searches check the range and first matching position in the C++ lab', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton:enabled');
    const error = page.locator('#loadError');
    const step = page.locator('#stepButton');
    const mark = page.locator('#codeHighlight mark');

    async function run() {
      await start.click();
      await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 90000 });
      for (let i = 0; i < 24 && await step.isVisible() && await step.isEnabled(); ++i) {
        await step.click();
        await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
      }
    }

    for (const [name, requestedIndex] of [['find', 1], ['find_not', 2]]) {
      await page.goto(new URL('/algoritmos/?snippet=' + name + '&impl=cpp&cpp=manual', base).href);
      await start.waitFor();
      const source = await editor.inputValue();
      assert.match(source, /requires Readable<I> && EqualityComparable<ValueType<I>>/);
      assert.match(source, /pre\(readable_bounded_range\(f, l\)\)/);
      assert.match(source, /post \[first = f\] \(r:[\s\S]*?contracts::all_of\(first, r,/);
      await run();
      assert.equal(await error.isVisible(), false);
      await page.locator('#sequence').getByText('result', { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => iterators_int.result.index), requestedIndex);
      assert.equal(await page.locator('#hg-right-y').innerText(), '');
      const operations = await page.locator('#hg-right-b-b-data').inputValue();
      assert.equal(operations.match(/source\(/g)?.length, requestedIndex + 1);
    }

    await page.goto(new URL('/algoritmos/?snippet=find&impl=cpp&cpp=manual', base).href);
    await start.waitFor();
    const original = await editor.inputValue();

    for (const [call, expectedIndex] of [['find(f, l, 10)', 4], ['find(f, f, 9)', 0]]) {
      await editor.fill(original.replace('find(f, l, 9)', call));
      await run();
      assert.equal(await error.isVisible(), false);
      assert.equal(await page.evaluate(() => iterators_int.result.index), expectedIndex);
      await page.getByRole('button', { name: 'Editar', exact: true }).click();
    }

    await editor.fill(original.replace('find(f, l, 9)', 'find(l, f, 9)'));
    await run();
    assert.match(await error.innerText(), /Precondición incumplida/);
    assert.equal(await mark.textContent(), 'pre(readable_bounded_range(f, l))');
    assert.doesNotMatch(await page.locator('#hg-right-b-b-data').inputValue(), /source\(/);

    await page.getByRole('button', { name: 'Editar', exact: true }).click();
    await editor.fill(original.replace('return f;', 'return successor(f);').replace('{3, 9, 5, 9}', '{3, 9, 9, 5}'));
    await run();
    assert.match(await error.innerText(), /Postcondición incumplida/);
    assert.match(await mark.textContent(), /^post \[first = f\] \(r:[\s\S]*?contracts::all_of/);
  } finally {
    await browser.close();
  }
});

test('a C++ quantifier opens in the book and validates the range without rechecking the answer', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/eop-interactivo/?page=95&snippet=all&impl=cpp&cpp=manual', base).href);
    const lab = page.frameLocator('#book-lab');
    await lab.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    await lab.locator('#startButton:enabled').waitFor();
    assert.match(await lab.locator('#codeArea').inputValue(), /bool all\(I const f, I const l, P const p\)/);
    const selectedSource = await lab.locator('#codeArea').evaluate(editor => editor.value.slice(editor.selectionStart));
    assert.match(selectedSource, /^template[^]*?bool all\(/);
    assert.doesNotMatch(selectedSource, /^template[^]*?I find_if_not\(/);
    assert.match(selectedSource, /pre\(readable_bounded_range/);
    assert.doesNotMatch(selectedSource, /post\(/);
    assert.equal(await page.locator('#book-page').inputValue(), '95');

    await page.goto(new URL('/algoritmos/?snippet=all&impl=cpp&cpp=manual', base).href);
    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton:enabled');
    const error = page.locator('#loadError');
    const step = page.locator('#stepButton');
    await start.waitFor();
    const original = await editor.inputValue();

    async function run(source) {
      await editor.fill(source);
      await start.click();
      await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 90000 });
      for (let i = 0; i < 24 && await step.isVisible() && await step.isEnabled(); ++i) {
        await step.click();
        await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
      }
    }

    const mixed = original.replace('{2, 4, 6}', '{2, 3, 4}');
    await run(mixed);
    assert.equal(await error.isVisible(), false);
    await page.locator('svg [data-copy-value="result"]').getByText('false', { exact: true }).waitFor();
    const log = await page.locator('#hg-right-b-b-data').inputValue();
    assert.equal((log.match(/even\(/g) ?? []).length, 2);
    assert.match(log, /even\(3\) = false/);

    await page.getByRole('button', { name: 'Editar', exact: true }).click();
    await run(mixed.replace('all(f, l, even)', 'all(f, f, even)'));
    assert.equal(await error.isVisible(), false);
    await page.locator('svg [data-copy-value="result"]').getByText('true', { exact: true }).waitFor();
    assert.doesNotMatch(await page.locator('#hg-right-b-b-data').inputValue(), /even\(/);

    await page.getByRole('button', { name: 'Editar', exact: true }).click();
    await run(mixed.replace('all(f, l, even)', 'all(l, f, even)'));
    assert.match(await error.innerText(), /Precondición incumplida/);
    assert.equal(await page.locator('#codeHighlight mark').textContent(), 'pre(readable_bounded_range(f, l))');
    assert.doesNotMatch(await page.locator('#hg-right-b-b-data').inputValue(), /even\(/);
  } finally {
    await browser.close();
  }
});

test('C++ for_each returns an accumulated procedure and can run edited input', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/algoritmos/?snippet=for_each&impl=cpp&cpp=manual', base).href);
    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton:enabled');
    const step = page.locator('#stepButton');
    const error = page.locator('#loadError');
    await start.waitFor();
    const original = await editor.inputValue();
    assert.match(original, /requires Readable<I> && UnaryProcedure<Proc, ValueType<I>>/);
    assert.match(original, /pre\(readable_bounded_range\(f, l\)\)/);
    const cases = [
      [original, 12, 20],
      [original.replace('total += value;', 'total = 10 * total + value;'), 246, 2468],
    ];
    for (const [source, total, reused] of cases) {
      await editor.fill(source);
      await start.click();
      await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 90000 });
      for (let i = 0; i < 24 && await step.isVisible() && await step.isEnabled(); ++i) {
        await step.click();
        await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
      }
      assert.equal(await error.isVisible(), false);
      for (const [name, value] of [['total', total], ['after_reuse', reused]]) {
        await page.locator('svg [data-copy-value="' + name + '"]').getByText(String(value), { exact: true }).waitFor();
      }
      assert.equal(await page.locator('#hg-right-y').innerText(), '');
      await page.getByRole('button', { name: 'Editar', exact: true }).click();
    }
  } finally {
    await browser.close();
  }
});

test('C++ counts execute once per input value and enforce range and result bounds', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton:enabled');
    const error = page.locator('#loadError');
    const step = page.locator('#stepButton');
    const log = page.locator('#hg-right-b-b-data');
    const markedCode = page.locator('#codeHighlight mark');

    async function run() {
      await start.click();
      await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 90000 });
      const highlights = [];
      for (let i = 0; i < 65 && await step.isVisible() && await step.isEnabled(); ++i) {
        await step.click();
        await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
        if (await markedCode.count()) highlights.push(await markedCode.textContent());
      }
      return highlights;
    }
    const result = page.locator('svg [data-copy-value="result"]');

    const counts = [
      ['count_if', 3, 10],
      ['count_if_not', 2, 5],
      ['count_if_for_each', 3, 5],
      ['count_if_n', 2, 4],
      ['count_if_not_n', 2, 4],
    ];
    for (const [name, expected, evaluations] of counts) {
      await page.goto(new URL('/algoritmos/?snippet=' + name + '&impl=cpp&cpp=manual', base).href);
      await start.waitFor();
      const highlights = await run();
      assert.equal(await error.isVisible(), false);
      await result.getByText(String(expected), { exact: true }).waitFor();
      assert.equal((await log.inputValue()).match(/even\(/g)?.length, evaluations, name);
      if (name === 'count_if') {
        assert.equal(highlights.filter(text => text === 'return count_if(f, l, p, DistanceType<I>{0});').length, 1);
        assert.equal(highlights.filter(text => text === 'if (p(source(f)))').length, 10);
        assert.equal(highlights.filter(text => text === 'j = successor(j);').length, 6);
        const iter = await page.evaluate(() => ({
          index: iterators_int.advanced?.index,
          sequence: iterators_int.advanced?.data.name,
        }));
        assert.deepEqual(iter, { index: 3, sequence: 'positions' });
      }
    }

    await page.goto(new URL('/algoritmos/?snippet=count_if&impl=cpp&cpp=manual', base).href);
    await start.waitFor();
    const boundedSource = await editor.inputValue();
    assert.match(boundedSource, /count_if\(I f, I l, P p\)/);
    assert.doesNotMatch(boundedSource, /I f =/);
    await editor.fill(boundedSource
      .replace('count_if(f, l, even)', 'count_if(successor(f), l, even)')
      .replace('return count_if(f, l, p, DistanceType<I>{0});',
        'return count_if(f, l, p, DistanceType<I>{0}) + 3;'));
    await run();
    assert.match(await error.innerText(), /Postcondición incumplida/);
    assert.equal(await markedCode.textContent(), 'post [n = distance(f, l)] (r: 0 <= r && r <= n)');

    await page.goto(new URL('/algoritmos/?snippet=count_if_n&impl=cpp&cpp=manual', base).href);
    await start.waitFor();
    const source = await editor.inputValue();
    await editor.fill(source.replace('count_if_n(f, 4, even)', 'count_if_n(f, 0, even)'));
    await run();
    await result.getByText('0', { exact: true }).waitFor();
    assert.doesNotMatch(await log.inputValue(), /even\(/);
    await page.getByRole('button', { name: 'Editar', exact: true }).click();

    await editor.fill(source.replace('count_if_n(f, 4, even)', 'count_if_n(f, 6, even)'));
    await run();
    assert.match(await error.innerText(), /Precondición incumplida/);
    assert.doesNotMatch(await log.inputValue(), /even\(/);
    await page.getByRole('button', { name: 'Editar', exact: true }).click();

    await editor.fill(source.replace('return count;', 'return n + 1;'));
    await run();
    assert.match(await error.innerText(), /Postcondición incumplida/);
    assert.equal(await markedCode.textContent(), 'post(r: 0 <= r && r <= n)');
    await page.getByRole('button', { name: 'Editar', exact: true }).click();

    await editor.fill(source.replace('if (p(source(f))) ++count;', 'if (p(source(f))) return n + 1;'));
    await run();
    assert.match(await error.innerText(), /Postcondición incumplida/);
  } finally {
    await browser.close();
  }
});

test('C++ counted searches report both results and respect the requested prefix', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/eop-interactivo/?page=99&snippet=all_n&impl=cpp&cpp=manual', base).href);
    const lab = page.frameLocator('#book-lab');
    await lab.getByRole('button', { name: 'C++', pressed: true }).waitFor();
    const bookSource = await lab.locator('#codeArea').evaluate(editor => editor.value.slice(editor.selectionStart));
    assert.match(bookSource, /^template[^]*?bool all_n\(/);
    assert.doesNotMatch(bookSource, /post\(/);
    assert.equal(await page.locator('#book-page').inputValue(), '99');

    const editor = page.locator('#codeArea');
    const start = page.locator('#startButton:enabled');
    const error = page.locator('#loadError');
    const step = page.locator('#stepButton');
    const log = page.locator('#hg-right-b-b-data');
    const edit = page.getByRole('button', { name: 'Editar', exact: true });

    async function open(name) {
      await page.goto(new URL('/algoritmos/?snippet=' + name + '&impl=cpp&cpp=manual', base).href);
      await start.waitFor();
      return editor.inputValue();
    }

    async function run() {
      await start.click();
      await step.or(error).filter({ visible: true }).first().waitFor({ timeout: 90000 });
      for (let i = 0; i < 30 && await step.isVisible() && await step.isEnabled(); ++i) {
        await step.click();
        await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
      }
    }

    async function assertResult(index, remaining) {
      assert.equal(await error.isVisible(), false);
      await page.locator('svg [data-copy-value="result.remaining"]').getByText(String(remaining), { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => iterators_int['result.iterator'].index), index);
    }

    for (const [name, index, remaining] of [
      ['find_if_n', 2, 3], ['find_if_not_n', 2, 2], ['find_n', 1, 4], ['find_not_n', 2, 1],
    ]) {
      await open(name);
      await run();
      await assertResult(index, remaining);
    }

    const source = await open('find_if_n');
    for (const [length, index, evaluations] of [[2, 2, 2], [0, 0, 0]]) {
      await editor.fill(source.replace('find_if_n(f, 5, even)', 'find_if_n(f, ' + length + ', even)'));
      await run();
      await assertResult(index, 0);
      const operations = await log.inputValue();
      assert.equal((operations.match(/even\(/g) ?? []).length, evaluations);
      assert.doesNotMatch(operations, /even\(8\)/);
      await edit.click();
    }

    await editor.fill(source.replace('find_if_n(f, 5, even)', 'find_if_n(f, 6, even)'));
    await run();
    assert.match(await error.innerText(), /Precondición incumplida/);
    assert.doesNotMatch(await log.inputValue(), /even\(/);
    await edit.click();

    await editor.fill(source.replace('return {f, remaining};', 'return {f, remaining - 1};'));
    await run();
    assert.match(await error.innerText(), /Postcondición incumplida/);
    assert.match(await page.locator('#codeHighlight mark').textContent(), /distance\(first, r.iterator\) == n - r.remaining/);
  } finally {
    await browser.close();
  }
});

test('C++ drawing follows the current frame, initialized declarations, and block shadowing', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL('/algoritmos/?snippet=count_if&impl=cpp&cpp=manual', base).href);
    const editor = page.locator('#codeArea');
    const next = page.locator('#stepButton');
    const start = page.locator('#startButton:enabled');
    await start.waitFor();
    const original = await editor.inputValue();
    await editor.fill(original
      .replace('if (p(source(f))) j = successor(j);', `if (p(source(f))) {
            int const delta = 1;
            j = successor(j);
            {
                int const j = 42;
                int const copied = j;
            }
        }`)
      .replace('int const data[]', 'int const S[]')
      .replace('auto const [f, l] = rng(data);', 'int const unrelated[] = {10, 20};\n    auto const [F, l] = rng(S);')
      .replace('auto const result = count_if(f, l, even);',
        'int marker;\n    marker = 99;\n    auto const matches = count_if(F, l, even);')
      .replace('count_if(f, l, even, j)', 'count_if(F, l, even, j)'));

    await start.click();
    const error = page.locator('#loadError');
    await next.or(error).filter({ visible: true }).first().waitFor({ timeout: 90000 });
    if (await error.isVisible()) assert.fail(await error.innerText());
    const mark = page.locator('#codeHighlight mark');
    const drawn = name => page.locator(`svg [data-copy-value="${name}"]`);
    const scoped = async (name, value) =>
      drawn(name).getByText(String(value), { exact: true }).first().waitFor({ timeout: 4000 });
    const iterators = () => page.evaluate(() => Object.keys(iterators_int).sort());
    async function stepTo(instruction) {
      for (let i = 0; i < 40 && await next.isVisible() && await next.isEnabled(); ++i) {
        await next.click();
        await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
        if (await mark.count() && (await mark.textContent()) === instruction) return;
      }
      assert.fail('Did not reach ' + instruction);
    }

    await stepTo('int const S[] = {2, 3, 4, 7, 8};');
    assert.equal(await drawn('S').count(), 0);
    assert.deepEqual(await iterators(), []);
    await stepTo('auto const [F, l] = rng(S);');
    await scoped('S', 2);
    assert.deepEqual(await iterators(), []);
    await stepTo('marker = 99;');
    assert.equal(await drawn('marker').count(), 0);
    await stepTo('auto const matches = count_if(F, l, even);');
    await scoped('marker', 99);
    await scoped('unrelated', 10);
    assert.deepEqual(await iterators(), ['F', 'l']);
    assert.equal(await drawn('matches').count(), 0);
    await stepTo('return count_if(f, l, p, DistanceType<I>{0});');
    assert.deepEqual(await iterators(), ['f', 'l']);
    assert.equal(await drawn('j').count(), 0);
    assert.equal(await drawn('marker').count(), 0);
    assert.equal(await drawn('unrelated').count(), 0);
    await scoped('S', 8);
    await drawn('S').getByText('S:', { exact: true }).waitFor();
    assert.equal(await drawn('S').count(), 1);
    assert.equal(await page.evaluate(() => iterators_int.f.data.name), 'S');
    assert.equal(await drawn('n').count(), 0);

    await stepTo('j = successor(j);');
    await scoped('j', 0);
    await scoped('delta', 1);
    await stepTo('int const copied = j;');
    await scoped('j', 42);
    assert.equal(await drawn('copied').count(), 0);
    await stepTo('f = successor(f);');
    await scoped('j', 1);
    assert.equal(await drawn('delta').count(), 0);
    assert.equal(await drawn('copied').count(), 0);

    for (let i = 0; i < 65 && await next.isVisible() && await next.isEnabled(); ++i) {
      await next.click();
      await page.locator('#stepButton[aria-busy="true"]').waitFor({ state: 'detached' });
    }
    await scoped('matches', 3);
    await scoped('marker', 99);
    await scoped('S', 8);
    assert.equal(await drawn('delta').count(), 0);
    assert.equal(await page.locator('#loadError').isVisible(), false);
  } finally {
    await browser.close();
  }
});
