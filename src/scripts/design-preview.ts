const root = document.documentElement;
const colorButton = document.querySelector<HTMLButtonElement>('.theme-toggle');
const choices = document.querySelectorAll<HTMLButtonElement>('[data-design-choice]');
const designs = ['minimal', 'technical', 'editorial'];
const design = () => root.dataset.design || 'minimal';
const colorKey = () => (design() === 'editorial' ? 'cp-theme' : `cp-${design()}-theme`);
const defaultColor = () => (design() === 'editorial' ? 'light' : 'dark');
const paper: Record<string, [string, string]> = {
  minimal: ['#1c1b19', '#f6f3ec'],
  technical: ['#0c1118', '#f2f5f8'],
  editorial: ['#1c221e', '#f7f5ef'],
};

function updateControls() {
  choices.forEach((button) => {
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.designChoice === (root.dataset.design || root.dataset.defaultDesign)),
    );
  });
  const dark = root.dataset.theme === 'dark';
  colorButton?.setAttribute('aria-pressed', String(dark));
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', (paper[design()] ?? paper.minimal)[dark ? 0 : 1]);
}

function restoreColor() {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(colorKey());
  } catch {}
  root.dataset.theme = saved === 'dark' || saved === 'light' ? saved : defaultColor();
}

choices.forEach((button) => {
  button.addEventListener('click', () => {
    const choice = button.dataset.designChoice;
    if (!choice || !designs.includes(choice)) return;
    root.dataset.design = choice;
    try {
      sessionStorage.setItem('cp-design-preview', choice);
    } catch {}
    const url = new URL(location.href);
    url.searchParams.set('design', choice);
    history.replaceState(null, '', url);
    restoreColor();
    updateControls();
  });
});

document.querySelector('.close-design-preview')?.addEventListener('click', () => {
  try {
    sessionStorage.removeItem('cp-design-preview');
  } catch {}
  root.dataset.design = root.dataset.defaultDesign;
  delete root.dataset.designPreview;
  const url = new URL(location.href);
  url.searchParams.delete('design');
  history.replaceState(null, '', url);
  restoreColor();
  updateControls();
});

colorButton?.addEventListener('click', () => {
  const color = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = color;
  try {
    localStorage.setItem(colorKey(), color);
  } catch {}
  updateControls();
});
updateControls();
