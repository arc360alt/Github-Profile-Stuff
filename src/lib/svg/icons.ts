export type IconKey =
  | 'commit'
  | 'bolt'
  | 'flame'
  | 'repo'
  | 'star'
  | 'fork'
  | 'pullRequest'
  | 'merge'
  | 'eye'
  | 'people'
  | 'tag'
  | 'issue';

export const FLAME_PATH =
  'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z';
export const STAR_PATH = 'M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-.9z';
export const FORK_PATH =
  'M6 3a2 2 0 1 0-1 3.73V9a3 3 0 0 0 3 3h4v2.27a2 2 0 1 0 1 0V12h.5A3.5 3.5 0 0 0 17 8.5V6.73A2 2 0 1 0 16 3a2 2 0 0 0 0 3.73V8.5A1.5 1.5 0 0 1 14.5 10H12V9a3 3 0 0 0-3-3H7V6.73A2 2 0 0 0 6 3z';
export const REPO_PATH = 'M4 3h13a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7l-3-3V5a2 2 0 0 1 2-2z';
export const PEOPLE_PATH =
  'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8-1a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2 19c0-3.3 2.7-6 6-6s6 2.7 6 6H2zm12.5 0c-.1-2-.9-3.8-2.1-5.2.6-.2 1.2-.3 1.9-.3 3 0 5.5 2.4 5.7 5.5h-5.5z';
export const BOLT_PATH = 'M13 2 4 14h6l-1 8 9-12h-6l1-8z';
export const TAG_PATH =
  'M11.5 3H5a2 2 0 0 0-2 2v6.5a2 2 0 0 0 .59 1.41l8 8a2 2 0 0 0 2.82 0l6.5-6.5a2 2 0 0 0 0-2.82l-8-8A2 2 0 0 0 11.5 3z';

/** Renders icon markup assuming a 24x24 viewBox; wrap in a nested <svg viewBox="0 0 24 24">. */
export function renderIcon(key: IconKey, color: string, strokeWidth = 1.8): string {
  switch (key) {
    case 'flame':
      return `<path d="${FLAME_PATH}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round" />`;
    case 'star':
      return `<path d="${STAR_PATH}" fill="${color}" />`;
    case 'fork':
      return `<path d="${FORK_PATH}" fill="${color}" />`;
    case 'repo':
      return `<path d="${REPO_PATH}" fill="${color}" />`;
    case 'people':
      return `<path d="${PEOPLE_PATH}" fill="${color}" />`;
    case 'bolt':
      return `<path d="${BOLT_PATH}" fill="${color}" />`;
    case 'commit':
      return `<circle cx="12" cy="12" r="3.2" fill="none" stroke="${color}" stroke-width="${strokeWidth}" /><line x1="2.5" y1="12" x2="8.3" y2="12" stroke="${color}" stroke-width="${strokeWidth}" /><line x1="15.7" y1="12" x2="21.5" y2="12" stroke="${color}" stroke-width="${strokeWidth}" />`;
    case 'pullRequest':
      return `<circle cx="6" cy="6" r="2.4" fill="none" stroke="${color}" stroke-width="${strokeWidth}" /><circle cx="6" cy="18" r="2.4" fill="none" stroke="${color}" stroke-width="${strokeWidth}" /><circle cx="18" cy="8" r="2.4" fill="none" stroke="${color}" stroke-width="${strokeWidth}" /><line x1="6" y1="8.4" x2="6" y2="15.6" stroke="${color}" stroke-width="${strokeWidth}" /><path d="M18 10.4V13a3 3 0 0 1-3 3h-2.5" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" />`;
    case 'merge':
      return `<circle cx="6" cy="6" r="2.4" fill="none" stroke="${color}" stroke-width="${strokeWidth}" /><circle cx="18" cy="18" r="2.4" fill="none" stroke="${color}" stroke-width="${strokeWidth}" /><path d="M6 8.4V12a3 3 0 0 0 3 3h4.5" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" /><line x1="18" y1="15.6" x2="18" y2="9" stroke="${color}" stroke-width="${strokeWidth}" />`;
    case 'eye':
      return `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linejoin="round" /><circle cx="12" cy="12" r="3" fill="${color}" />`;
    case 'tag':
      return `<path d="${TAG_PATH}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linejoin="round" /><circle cx="8" cy="8" r="1.4" fill="${color}" />`;
    case 'issue':
      return `<circle cx="12" cy="12" r="9" fill="none" stroke="${color}" stroke-width="${strokeWidth}" /><circle cx="12" cy="12" r="3" fill="${color}" />`;
    default:
      return '';
  }
}

export function iconGlyph(key: IconKey, x: number, y: number, size: number, color: string): string {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24">${renderIcon(key, color)}</svg>`;
}
