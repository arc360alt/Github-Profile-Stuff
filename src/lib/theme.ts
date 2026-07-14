export interface Theme {
  name: 'dark' | 'light';
  surface: string;
  border: string;
  primaryText: string;
  secondaryText: string;
  mutedText: string;
  grid: string;
  series: string;
  seriesArea: string;
  good: string;
}

const dark: Theme = {
  name: 'dark',
  surface: '#161a35',
  border: 'rgba(255,255,255,0.10)',
  primaryText: '#eef2ff',
  secondaryText: '#c3cbef',
  mutedText: '#7d89b8',
  grid: '#2b3163',
  series: '#8ab4f8',
  seriesArea: '#8ab4f8',
  good: '#3ddc84',
};

const light: Theme = {
  name: 'light',
  surface: '#fcfcfb',
  border: 'rgba(11,11,11,0.10)',
  primaryText: '#0b0b0b',
  secondaryText: '#52514e',
  mutedText: '#898781',
  grid: '#e1e0d9',
  series: '#2a78d6',
  seriesArea: '#2a78d6',
  good: '#0ca30c',
};

function sanitizeHexColor(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(trimmed)) return null;
  return `#${trimmed}`;
}

/**
 * `accent` lets embedders override the single brand color used for lines,
 * icons, and highlighted numbers, while keeping the rest of the theme
 * (surface, text, grid) consistent and readable.
 */
export function resolveTheme(themeParam: string | null, accentParam?: string | null): Theme {
  const base = themeParam === 'light' ? light : dark;
  const accent = sanitizeHexColor(accentParam ?? null);
  if (!accent) return base;
  return { ...base, series: accent, seriesArea: accent };
}
