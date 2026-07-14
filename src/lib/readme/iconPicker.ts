import { SKILL_ICON_NAMES } from './skillIcons';

export interface IconPickerElements {
  modal: HTMLElement;
  closeBtn: HTMLButtonElement;
  doneBtn: HTMLButtonElement;
  search: HTMLInputElement;
  grid: HTMLElement;
  count: HTMLElement;
}

/**
 * A searchable, multi-select grid over every skillicons.dev icon. Shared
 * between the homepage's Tech Stack widget preview and the README Creator's
 * Tech Stack Icons block so the picker UI/behavior only exists once.
 */
export function createIconPicker(els: IconPickerElements) {
  let built = false;
  let selected = new Set<string>();
  let onDone: ((icons: string[]) => void) | null = null;

  function buildOnce() {
    if (built) return;
    els.grid.innerHTML = SKILL_ICON_NAMES.map(
      (name) => `
        <button type="button" class="icon-option" data-name="${name}">
          <img src="https://skillicons.dev/icons?i=${name}" alt="${name}" loading="lazy" />
          <span>${name}</span>
        </button>
      `,
    ).join('');
    built = true;
  }

  function updateSelectionUi() {
    els.grid.querySelectorAll<HTMLButtonElement>('.icon-option').forEach((option) => {
      option.classList.toggle('selected', selected.has(option.dataset.name ?? ''));
    });
    els.count.textContent = `${selected.size} selected`;
  }

  els.grid.addEventListener('click', (event) => {
    const option = (event.target as HTMLElement).closest<HTMLButtonElement>('.icon-option');
    if (!option) return;
    const name = option.dataset.name ?? '';
    if (selected.has(name)) selected.delete(name);
    else selected.add(name);
    updateSelectionUi();
  });

  els.search.addEventListener('input', () => {
    const query = els.search.value.trim().toLowerCase();
    els.grid.querySelectorAll<HTMLButtonElement>('.icon-option').forEach((option) => {
      const matches = !query || (option.dataset.name ?? '').includes(query);
      option.classList.toggle('hidden-by-search', !matches);
    });
  });

  function close() {
    els.modal.hidden = true;
    onDone = null;
  }

  els.closeBtn.addEventListener('click', close);
  els.modal.addEventListener('click', (event) => {
    if (event.target === els.modal) close();
  });
  els.doneBtn.addEventListener('click', () => {
    const callback = onDone;
    const result = [...selected];
    close();
    callback?.(result);
  });

  return {
    open(currentIconsCsv: string, callback: (icons: string[]) => void) {
      buildOnce();
      selected = new Set(
        currentIconsCsv
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      );
      onDone = callback;
      els.search.value = '';
      els.grid.querySelectorAll('.icon-option').forEach((option) => option.classList.remove('hidden-by-search'));
      updateSelectionUi();
      els.modal.hidden = false;
    },
  };
}
