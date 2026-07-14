import { SOCIAL_PLATFORMS, decodeSocialEntries, encodeSocialEntries, socialBadgeUrl } from './socials';

export interface SocialPickerElements {
  modal: HTMLElement;
  closeBtn: HTMLButtonElement;
  doneBtn: HTMLButtonElement;
  list: HTMLElement;
}

/**
 * A form listing every known social platform with one text input each
 * (username/handle/URL). Shared between the homepage's Social Links widget
 * preview and the README Creator's Social Links block.
 */
export function createSocialPicker(els: SocialPickerElements) {
  let built = false;
  let onDone: ((entriesCsv: string) => void) | null = null;

  function buildOnce() {
    if (built) return;
    els.list.innerHTML = SOCIAL_PLATFORMS.map(
      (platform) => `
        <div class="social-row">
          <img src="${socialBadgeUrl(platform, 'flat')}" alt="${platform.label}" class="social-row-badge" />
          <input type="text" data-platform-input="${platform.id}" placeholder="${platform.placeholder}" />
        </div>
      `,
    ).join('');
    built = true;
  }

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
    const entries: Array<{ platformId: string; value: string }> = [];
    els.list.querySelectorAll<HTMLInputElement>('input[data-platform-input]').forEach((input) => {
      if (input.value.trim()) {
        entries.push({ platformId: input.dataset.platformInput ?? '', value: input.value.trim() });
      }
    });
    close();
    callback?.(encodeSocialEntries(entries));
  });

  return {
    open(currentEntriesCsv: string, callback: (entriesCsv: string) => void) {
      buildOnce();
      onDone = callback;
      const existing = new Map(decodeSocialEntries(currentEntriesCsv).map((e) => [e.platformId, e.value]));
      els.list.querySelectorAll<HTMLInputElement>('input[data-platform-input]').forEach((input) => {
        input.value = existing.get(input.dataset.platformInput ?? '') ?? '';
      });
      els.modal.hidden = false;
    },
  };
}
