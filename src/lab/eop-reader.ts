import { draftPages, firstExamplePage, firstPage, lastPage, officialPdf, pageExamples, pageFromLabel, pageLabel, pdfPage, sections, type BookExample } from './eop-book';

import { searchBookText } from './eop-text-search';

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const reader = byId<HTMLElement>('eop-reader');
const layout = reader.querySelector<HTMLElement>('.reader-layout')!;
const viewButtons = reader.querySelectorAll<HTMLButtonElement>('[data-reader-view]');
const toggleView = byId<HTMLButtonElement>('book-toggle-view');
const mobileLayout = matchMedia('(max-width: 830px), (max-width: 1024px) and (hover: none) and (pointer: coarse)');
const bookPanel = layout.querySelector<HTMLElement>('.book')!;
const labPanel = layout.querySelector<HTMLElement>('.analyzer')!;
const es = document.documentElement.lang === 'es';

if (window.parent !== window) {
  function identifyOfficialHost(event: MessageEvent) {
    if (event.source !== window.parent || event.data !== 'interactive-eop:official-host') return;
    if (event.origin !== 'https://elementsofprogramming.com' &&
        event.origin !== 'https://www.elementsofprogramming.com') return;

    reader.dataset.readerHost = 'elements-of-programming';
    const brandLink = byId<HTMLAnchorElement>('book-brand-link');
    brandLink.href = new URL('/', event.origin).href;
    brandLink.target = '_top';
    brandLink.setAttribute('aria-label', es ? 'Sitio oficial del libro' : 'Official book website');
    window.removeEventListener('message', identifyOfficialHost);
  }

  window.addEventListener('message', identifyOfficialHost);
  // This request carries no reader data. Only a verified parent can select the official context.
  window.parent.postMessage('interactive-eop:identify-host', '*');
}
const pageInput = byId<HTMLInputElement>('book-page');
const chapterDialog = byId<HTMLDialogElement>('book-chapters');
const algorithmDialog = byId<HTMLDialogElement>('book-algorithms');
const pageAlgorithmDialog = byId<HTMLDialogElement>('book-page-algorithms');
const pageAlgorithmList = byId<HTMLUListElement>('book-page-algorithm-list');
const textDialog = byId<HTMLDialogElement>('book-text-search');
const chapterButtons = chapterDialog.querySelectorAll<HTMLButtonElement>('[data-chapter-page]');
const algorithmSearch = byId<HTMLInputElement>('book-algorithm');
const kindButtons = algorithmDialog.querySelectorAll<HTMLButtonElement>('[data-book-kind]');
const results = byId<HTMLUListElement>('book-nav-results');
const resultCount = byId<HTMLParagraphElement>('book-nav-count');
const previous = byId<HTMLButtonElement>('book-previous');
const next = byId<HTMLButtonElement>('book-next');
const previousAlgorithm = byId<HTMLButtonElement>('book-previous-algorithm');
const nextAlgorithm = byId<HTMLButtonElement>('book-next-algorithm');
const algorithmPosition = byId('book-algorithm-position');
const pdfStage = byId<HTMLDivElement>('book-pdf-stage');
// A browser can open PDFs in a tab while failing to display them in a mobile iframe.
const mobileBrowser = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const useMobilePdf = mobileBrowser || navigator.pdfViewerEnabled === false;
const pdfPages = Array.from(pdfStage.querySelectorAll<HTMLDivElement>('.book-pdf-page'));
const pdfLink = byId<HTMLAnchorElement>('book-official');
const exampleList = byId<HTMLDivElement>('book-examples');
const moreExamples = byId<HTMLButtonElement>('book-more-examples');
const lab = byId<HTMLIFrameElement>('book-lab');
const notice = byId<HTMLParagraphElement>('book-notice');

const initialParams = new URL(location.href).searchParams;
const manualCpp = initialParams.get('cpp') === 'manual';
const requestedDraft = initialParams.get('draft') ?? '';
const initialDraft = !manualCpp && Object.hasOwn(draftPages, requestedDraft) ? requestedDraft : '';
const initialDraftPages = draftPages[initialDraft] ?? [];
const draftHome = initialDraftPages.find(({ match }) => match === 'reference') ?? initialDraftPages[0];
const rawPage = Number(initialParams.get('page') ?? draftHome?.page ?? firstExamplePage);
let preferCpp = Boolean(initialDraft) || (initialParams.get('impl') ?? (manualCpp ? 'ts' : 'cpp')) === 'cpp';
let page = Number.isInteger(rawPage) && rawPage >= firstPage && rawPage <= lastPage ? rawPage : firstExamplePage;
let activeExample = '';
let visiblePage = firstPage - 1;
const pdfViews = new Map<number, { element: HTMLElement; abort?: AbortController }>();

const entryKey = (entry?: BookExample) => entry?.draft
  ? 'draft:' + entry.draft
  : entry?.example ?? '';
const entryId = (entry: BookExample) => entryKey(entry) ||
  (entry.itemNumber ? `${entry.kind}:${entry.itemNumber}` : entry.label);
const itemLabel = (entry: BookExample) => entry.itemNumber
  ? `${entry.kind === 'project' ? (es ? 'Proyecto' : 'Project') : (es ? 'Ejercicio' : 'Exercise')} ${entry.itemNumber}`
  : '';
const pageEntries = () => pageExamples(page, !manualCpp);

function draftDetail(entry: BookExample) {
  const label = es ? 'Borrador C++' : 'C++ draft';
  if (entry.match === 'chapter') return label + (es ? ' · Solo capítulo' : ' · Chapter only');
  if (entry.match === 'mention') return label + (es ? ' · Mención' : ' · Mention');
  return label;
}

type ReaderView = 'split' | 'pdf' | 'lab';

function updatePanelAccessibility() {
  const view = mobileLayout.matches ? layout.dataset.mobileView : layout.dataset.view;
  bookPanel.inert = view === 'lab';
  labPanel.inert = view === 'pdf';
}

function setMobileView(view: Exclude<ReaderView, 'split'>) {
  layout.dataset.mobileView = view;
  toggleView.textContent = view === 'pdf' ? (es ? 'Ver código' : 'View code') : (es ? 'Ver PDF' : 'View PDF');
  updatePanelAccessibility();
}

toggleView.addEventListener('click', () => setMobileView(layout.dataset.mobileView === 'pdf' ? 'lab' : 'pdf'));
mobileLayout.addEventListener('change', updatePanelAccessibility);
updatePanelAccessibility();

function setView(view: ReaderView) {
  if (mobileLayout.matches || layout.dataset.view === view) return;
  const sheet = pdfPages[page - firstPage];
  const before = sheet.getBoundingClientRect();
  const offset = before.height ? (pdfStage.getBoundingClientRect().top - before.top) / before.height : 0;
  layout.dataset.view = view;
  updatePanelAccessibility();
  const after = sheet.getBoundingClientRect();
  pdfStage.scrollTop += after.top - pdfStage.getBoundingClientRect().top + after.height * offset;
  for (const button of viewButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.readerView === view));
  }
}

for (const button of viewButtons) {
  button.addEventListener('click', () => setView(button.dataset.readerView as ReaderView));
}
layout.querySelector('[data-focus-panel="pdf"]')?.addEventListener('click', () => setView('pdf'));
layout.querySelector('[data-focus-panel="lab"]')?.addEventListener('click', () => setView('lab'));
pdfStage.addEventListener('click', () => setView('pdf'));
labPanel.addEventListener('click', event => {
  const target = event.target as Element | null;
  if (target === labPanel || target === exampleList || target?.matches('.analyzer-content')) setView('lab');
});

function setSelection(entry?: BookExample, keepCurrent = false) {
  const key = entryKey(entry);
  if (key && activeExample !== key) {
    labStateObserver.disconnect();
    activeExample = key;
    const url = new URL(reader.dataset.labPath!, location.origin);
    if (entry?.draft) url.searchParams.set('draft', entry.draft);
    else if (entry?.example) url.searchParams.set('snippet', entry.example);
    url.searchParams.set('embed', 'book');
    url.searchParams.set('impl', preferCpp ? 'cpp' : 'ts');
    if (manualCpp) url.searchParams.set('cpp', 'manual');
    if (initialParams.get('compile') === 'browser') url.searchParams.set('compile', 'browser');
    lab.src = url.href;
  } else if (!key && !keepCurrent && activeExample) {
    labStateObserver.disconnect();
    activeExample = '';
    lab.removeAttribute('src');
  }

  const showLab = Boolean(key || (keepCurrent && activeExample));
  lab.hidden = !showLab;
  notice.hidden = showLab || !entry;
  notice.textContent = notice.hidden
    ? ''
    : (es ? 'Este algoritmo todavía no está disponible en el lab.' : 'This algorithm is not available in the lab yet.');
  markSelected(entry);
}

function isDebugging() {
  const labState = lab.contentDocument?.body?.dataset;
  return labState?.mode === 'executing' || labState?.startingSession === 'true';
}

function markSelected(entry?: BookExample) {
  const key = entry ? entryId(entry) : undefined;
  for (const button of reader.querySelectorAll<HTMLButtonElement>('#book-examples [data-entry], #book-page-algorithm-list [data-entry]')) {
    button.setAttribute('aria-pressed', String(button.dataset.entry === key));
  }
  fitExampleButtons();
  const url = new URL(location.href);
  if (entry?.example) url.searchParams.set('snippet', entry.example);
  else url.searchParams.delete('snippet');
  if (entry?.draft) url.searchParams.set('draft', entry.draft);
  else url.searchParams.delete('draft');
  if (url.href !== location.href) history.replaceState(null, '', url);
  updateAlgorithmNavigation(entry);
}

function syncLabState() {
  const state = lab.contentDocument?.body?.dataset;
  if (state?.preferredImplementation && preferCpp !== (state.preferredImplementation === 'cpp')) {
    preferCpp = state.preferredImplementation === 'cpp';
    const url = new URL(location.href);
    url.searchParams.set('impl', preferCpp ? 'cpp' : 'ts');
    history.replaceState(null, '', url);
  }
  const currentExample = state?.currentExample;
  if (currentExample && activeExample !== currentExample) {
    activeExample = currentExample;
    markSelected(pageEntries().find(entry => entryKey(entry) === currentExample || entry.draft === currentExample));
  }
  if (activeExample && !pageEntries().length && !isDebugging()) setSelection();
}

const labStateObserver = new MutationObserver(syncLabState);
lab.addEventListener('load', () => {
  labStateObserver.disconnect();
  const body = lab.contentDocument?.body;
  if (activeExample && body) {
    labStateObserver.observe(body, {
      attributeFilter: ['data-current-example', 'data-preferred-implementation', 'data-mode', 'data-starting-session'],
    });
    body.addEventListener('click', event => {
      const target = event.target as Element | null;
      if (target === body || target?.matches('.lab-main, .lab-toolbar, .lab-workspace')) setView('lab');
    });
    if (body.dataset.currentExample) syncLabState();
  }
});

function exampleButton(entry: BookExample, inDialog = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.entry = entryId(entry);
  const label = document.createElement('span');
  label.textContent = es ? entry.es ?? entry.label : entry.label;
  if (!inDialog) button.title = [label.textContent, itemLabel(entry)].filter(Boolean).join(' · ');
  button.append(label);
  if (entry.draft || !entry.example) {
    const badge = document.createElement('small');
    badge.textContent = entry.draft ? draftDetail(entry) : (es ? 'Pendiente' : 'Pending');
    button.append(badge);
  }
  button.addEventListener('click', event => {
    event.stopPropagation();
    if (inDialog) pageAlgorithmDialog.close();
    setSelection(entry);
    if (inDialog && event.detail === 0) {
      exampleList.querySelector<HTMLButtonElement>('[aria-pressed="true"]:not([hidden])')?.focus({ preventScroll: true });
    } else if (!inDialog && event.detail > 0 && button.matches(':focus-visible')) {
      button.blur();
    }
  });
  return button;
}

function fitExampleButtons() {
  const buttons = Array.from(exampleList.querySelectorAll<HTMLButtonElement>('[data-entry]'));
  for (const button of buttons) button.hidden = false;
  moreExamples.hidden = true;
  delete exampleList.dataset.overflow;
  if (buttons.length < 2) return;

  const style = getComputedStyle(exampleList);
  const available = exampleList.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (available <= 0) return;
  const gap = parseFloat(style.columnGap);
  const widths = buttons.map(button => button.getBoundingClientRect().width);
  if (widths.reduce((total, width) => total + width, gap * (buttons.length - 1)) <= available) return;

  moreExamples.hidden = false;
  exampleList.dataset.overflow = '';
  const selected = Math.max(0, buttons.findIndex(button => button.ariaPressed === 'true'));
  const visible = new Set([selected]);
  let remaining = available - moreExamples.getBoundingClientRect().width - gap - widths[selected];
  for (const [index, width] of widths.entries()) {
    if (index === selected) continue;
    if (width + gap > remaining) break;
    visible.add(index);
    remaining -= width + gap;
  }
  for (const [index, button] of buttons.entries()) button.hidden = !visible.has(index);
}

let exampleWidth = 0;
new ResizeObserver(([entry]) => {
  if (entry.contentRect.width === exampleWidth) return;
  exampleWidth = entry.contentRect.width;
  fitExampleButtons();
}).observe(exampleList);
document.fonts.addEventListener('loadingdone', fitExampleButtons);

moreExamples.addEventListener('click', event => {
  event.stopPropagation();
  const selected = exampleList.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.dataset.entry;
  pageAlgorithmList.replaceChildren(...pageEntries().map(entry => {
    const item = document.createElement('li');
    const button = exampleButton(entry, true);
    button.ariaPressed = String(button.dataset.entry === selected);
    item.append(button);
    return item;
  }));
  pageAlgorithmDialog.showModal();
  (pageAlgorithmList.querySelector<HTMLButtonElement>('[aria-pressed="true"]') ??
    pageAlgorithmList.querySelector('button'))?.focus();
});

function renderExamples(selection?: BookExample) {
  const entries = pageEntries();
  if (pageAlgorithmDialog.open) pageAlgorithmDialog.close();
  exampleList.replaceChildren(...entries.map(entry => exampleButton(entry)), moreExamples);
  if (!entries.length) {
    const text = document.createElement('p');
    text.textContent = es ? 'Sin algoritmos asociados a esta página.' : 'No algorithms are linked on this page.';
    exampleList.append(text);
  }

  if (selection) {
    setSelection(selection);
  } else if (isDebugging()) {
    setSelection(entries.find(entry => entryKey(entry) === activeExample), true);
  } else {
    setSelection(entries[0]);
  }
}

function showPdf() {
  pdfLink.href = `${officialPdf}#page=${pdfPage(page)}`;
  pdfPages[visiblePage - firstPage]?.removeAttribute('aria-current');
  pdfPages[page - firstPage].setAttribute('aria-current', 'page');
  visiblePage = page;

  for (const [number, view] of pdfViews) {
    if (Math.abs(number - page) <= 1) continue;
    view.abort?.abort();
    view.element.remove();
    pdfViews.delete(number);
  }

  // The current and neighboring pages share the same scroll geometry in both renderers.
  for (let number = Math.max(firstPage, page - 1); number <= Math.min(lastPage, page + 1); ++number) {
    if (pdfViews.has(number)) continue;
    const sheet = pdfPages[number - firstPage];
    const title = `${es ? 'Página' : 'Page'} ${pageLabel(number)}`;
    if (useMobilePdf) {
      const canvas = document.createElement('canvas');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', title);
      const abort = new AbortController();
      pdfViews.set(number, { element: canvas, abort });
      sheet.append(canvas);
      import('./eop-mobile-pdf')
        .then(({ renderPage }) => renderPage(canvas, pdfPage(number), abort.signal))
        .catch(() => {
          if (abort.signal.aborted) return;
          const fallback = document.createElement('a');
          fallback.href = `${officialPdf}#page=${pdfPage(number)}`;
          fallback.textContent = es ? `Abrir ${title.toLowerCase()} en el PDF oficial ↗` : `Open ${title.toLowerCase()} in the official PDF ↗`;
          fallback.target = '_blank';
          fallback.rel = 'noopener';
          pdfViews.set(number, { element: fallback });
          canvas.replaceWith(fallback);
        });
    } else {
      const frame = document.createElement('iframe');
      frame.title = title;
      frame.tabIndex = -1;
      frame.src = `${officialPdf}#page=${pdfPage(number)}&toolbar=0&navpanes=0&view=Fit`;
      pdfViews.set(number, { element: frame });
      sheet.append(frame);
    }
  }
}

function setPage(value: number, selection?: BookExample) {
  if (page !== value) lab.contentDocument?.dispatchEvent(new Event('eop-navigation'));
  page = value;
  pageInput.value = pageLabel(page);
  pageInput.setCustomValidity('');
  previous.disabled = page === firstPage;
  next.disabled = page === lastPage;
  const url = new URL(location.href);
  url.searchParams.set('page', String(page));
  history.replaceState(null, '', url);
  renderExamples(selection);
  showPdf();
}

function jumpToPage(value: number, selection?: BookExample) {
  const sheet = pdfPages[value - firstPage];
  if (!sheet) return;
  setPage(value, selection);
  pdfStage.scrollTop += sheet.getBoundingClientRect().top - pdfStage.getBoundingClientRect().top;
}

let scrollFrame = 0;
pdfStage.addEventListener('scroll', () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    const focus = pdfStage.getBoundingClientRect().top + pdfStage.clientHeight * 0.3;
    let low = 0;
    let high = pdfPages.length - 1;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (pdfPages[middle].getBoundingClientRect().bottom < focus) low = middle + 1;
      else high = middle;
    }
    const value = firstPage + low;
    if (value !== page) setPage(value);
    else lab.contentDocument?.dispatchEvent(new Event('eop-navigation'));
  });
}, { passive: true });

previous.addEventListener('click', () => jumpToPage(page - 1));
next.addEventListener('click', () => jumpToPage(page + 1));
pageInput.addEventListener('input', () => pageInput.setCustomValidity(''));
pageInput.addEventListener('focus', () => pageInput.select());
pageInput.addEventListener('blur', () => {
  pageInput.value = pageLabel(page);
  pageInput.setCustomValidity('');
});
pageInput.form?.addEventListener('submit', event => {
  event.preventDefault();
  const destination = pageFromLabel(pageInput.value);
  if (destination === undefined) {
    pageInput.setCustomValidity(es
      ? `Escribí una página entre 1 y ${lastPage}, o entre i y xiv.`
      : `Enter a page from 1 to ${lastPage}, or from i to xiv.`);
    pageInput.reportValidity();
    return;
  }
  jumpToPage(destination);
  pageInput.select();
});

byId('book-open-chapters').addEventListener('click', () => {
  const active = String(sections.findLast(([start]) => start <= page)![0]);
  chapterDialog.showModal();
  for (const button of chapterButtons) {
    if (button.dataset.chapterPage === active) {
      button.setAttribute('aria-current', 'true');
      button.focus();
    } else button.removeAttribute('aria-current');
  }
});
for (const button of chapterButtons) {
  button.addEventListener('click', () => {
    chapterDialog.close();
    jumpToPage(Number(button.dataset.chapterPage));
  });
}

const normalizeName = (name: string) => name.normalize('NFD')
  .replace(/\p{Diacritic}/gu, '')
  .toLowerCase()
  .replace(/[\s_-]+/g, ' ')
  .trim();

type CatalogEntry = { page: number; entry: BookExample; name: string };
const compareBookEntries = (left: CatalogEntry, right: CatalogEntry) => left.page - right.page ||
  (left.entry.itemNumber ?? '').localeCompare(right.entry.itemNumber ?? '', undefined, { numeric: true }) ||
  left.name.localeCompare(right.name);

const algorithmIndex = new Map<string, CatalogEntry>();
const algorithmStops: CatalogEntry[] = [];
const stopPositions = new Map<string, number>();
let lastStopKey: string | undefined;
for (let number = 1; number <= lastPage; ++number) {
  for (const entry of pageExamples(number, !manualCpp)) {
    const stop = { page: number, entry, name: normalizeName(entry.example ?? entry.label) };
    const key = entryId(entry);
    // A listing that continues on the next page is one navigation stop.
    if (key !== lastStopKey) algorithmStops.push(stop);
    stopPositions.set(`${number}:${key}`, algorithmStops.length - 1);
    lastStopKey = key;

    const previous = algorithmIndex.get(key);
    if (!previous || (entry.match === 'reference' && previous.entry.match !== 'reference')) {
      algorithmIndex.set(key, stop);
    }
  }
}

let previousStop: CatalogEntry | undefined;
let nextStop: CatalogEntry | undefined;

function updateAlgorithmNavigation(selected?: BookExample) {
  const key = selected ? entryId(selected) : undefined;
  const current = key ? stopPositions.get(`${page}:${key}`) : undefined;
  previousStop = current === undefined ? algorithmStops.findLast(stop => stop.page <= page) : algorithmStops[current - 1];
  nextStop = current === undefined ? algorithmStops.find(stop => stop.page >= page) : algorithmStops[current + 1];
  previousAlgorithm.disabled = !previousStop;
  nextAlgorithm.disabled = !nextStop;

  const entries = pageEntries();
  const position = key ? entries.findIndex(entry => entryId(entry) === key) + 1 : 0;
  const label = position ? `${position}/${entries.length}` : (es ? 'Alg.' : 'Algo');
  if (algorithmPosition.textContent !== label) algorithmPosition.textContent = label;
  algorithmPosition.title = selected ? (es ? selected.es ?? selected.label : selected.label) : '';
}

function jumpToAlgorithm(stop?: CatalogEntry) {
  if (!stop) return;
  if (stop.page === page) setSelection(stop.entry);
  else jumpToPage(stop.page, stop.entry);
}

previousAlgorithm.addEventListener('click', () => jumpToAlgorithm(previousStop));
nextAlgorithm.addEventListener('click', () => jumpToAlgorithm(nextStop));

type BookKindFilter = NonNullable<BookExample['kind']> | 'all';
let kindFilter: BookKindFilter = 'all';

function searchAlgorithms() {
  results.replaceChildren();
  const query = normalizeName(algorithmSearch.value);
  const rank = (name: string) => name === query ? 0 : name.startsWith(query) ? 1 : 2;
  const entries = [...algorithmIndex.values()].filter(({ entry }) =>
    kindFilter === 'all' || entry.kind === kindFilter,
  );
  const matches = entries.filter(({ entry, name }) =>
    name.includes(query) || normalizeName(es ? entry.es ?? entry.label : entry.label).includes(query) ||
    normalizeName(itemLabel(entry)).startsWith(query) || entry.itemNumber?.startsWith(query),
  ).sort((left, right) => kindFilter === 'all'
    ? rank(left.name) - rank(right.name) || left.name.localeCompare(right.name)
    : compareBookEntries(left, right));
  const labels = es
    ? { all: 'algoritmos', project: 'proyectos', exercise: 'ejercicios' }
    : { all: 'algorithms', project: 'projects', exercise: 'exercises' };
  const label = labels[kindFilter];
  resultCount.textContent = matches.length
    ? `${matches.length} / ${entries.length} ${label}`
    : es ? `No se encontraron ${label}.` : `No ${label} found.`;
  for (const match of matches) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'catalog-card';
    const detail = document.createElement('span');
    detail.className = 'catalog-category';
    const status = match.entry.draft
      ? draftDetail(match.entry)
      : match.entry.example ? '' : (es ? 'Pendiente' : 'Pending');
    const chapter = match.entry.itemNumber?.split('.')[0];
    detail.textContent = [
      `${es ? 'pág.' : 'p.'} ${pageLabel(match.page)}`,
      chapter && `${es ? 'Cap.' : 'Ch.'} ${chapter}`,
      itemLabel(match.entry),
      status,
    ].filter(Boolean).join(' · ');
    const name = document.createElement('span');
    name.className = 'catalog-name';
    name.textContent = es ? match.entry.es ?? match.entry.label : match.entry.label;
    button.append(detail, name);
    button.addEventListener('click', () => {
      algorithmDialog.close();
      if (mobileLayout.matches) setMobileView('lab');
      else if (layout.dataset.view === 'pdf') setView('split');
      jumpToPage(match.page, match.entry);
    });
    item.append(button);
    results.append(item);
  }
  algorithmDialog.scrollTop = 0;
}

for (const button of kindButtons) {
  button.addEventListener('click', () => {
    kindFilter = button.dataset.bookKind as BookKindFilter;
    for (const option of kindButtons) option.ariaPressed = String(option === button);
    searchAlgorithms();
  });
}

byId('book-open-algorithms').addEventListener('click', () => {
  searchAlgorithms();
  algorithmDialog.showModal();
});
for (const dialog of [chapterDialog, algorithmDialog, pageAlgorithmDialog, textDialog]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}
algorithmDialog.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing) return;
  event.preventDefault();
  algorithmDialog.close();
});
algorithmSearch.addEventListener('input', searchAlgorithms);
algorithmSearch.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.isComposing) return;
  event.preventDefault();
  results.querySelector('button')?.click();
});
const textQuery = byId<HTMLInputElement>('book-text-query');
const textResults = byId<HTMLUListElement>('book-text-results');
const textStatus = byId<HTMLParagraphElement>('book-text-status');
let searchId = 0;

byId('book-open-text-search').addEventListener('click', () => textDialog.showModal());
textDialog.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing) return;
  event.preventDefault();
  textDialog.close();
});
byId('book-text-form').addEventListener('submit', async event => {
  event.preventDefault();
  const id = ++searchId;
  textResults.replaceChildren();
  textStatus.textContent = es ? 'Buscando…' : 'Searching…';
  try {
    const matches = await searchBookText(textQuery.value);
    if (id !== searchId) return;
    textStatus.textContent = matches.length
      ? (es ? `Páginas con coincidencias: ${matches.length}` : `Pages with matches: ${matches.length}`)
      : (es ? 'No se encontraron coincidencias.' : 'No matches found.');
    for (const match of matches) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      const text = document.createElement('span');
      text.append(`${es ? 'Página' : 'Page'} ${pageLabel(match.page)}`);
      const chapter = sections.findLast(([start]) => start <= match.page)!;
      const section = document.createElement('span');
      section.className = 'text-result-section';
      section.textContent = chapter[es ? 2 : 1];
      text.append(section);
      const count = document.createElement('small');
      count.textContent = `${match.count} ${es
        ? (match.count === 1 ? 'coincidencia' : 'coincidencias')
        : (match.count === 1 ? 'match' : 'matches')}`;
      button.append(text, count);
      button.addEventListener('click', () => {
        textDialog.close();
        jumpToPage(match.page);
      });
      item.append(button);
      textResults.append(item);
    }
  } catch {
    if (id !== searchId) return;
    textStatus.textContent = es
      ? 'No se pudo cargar el índice. Volvé a intentar.'
      : 'The search index could not be loaded. Try again.';
  }
});

const initialExample = initialParams.get('snippet');
jumpToPage(page, pageEntries().find(entry => initialDraft
  ? entry.draft === initialDraft || entry.example === initialDraft
  : entry.example === (initialExample === 'count_if_basis' ? 'count_if' : initialExample)));
