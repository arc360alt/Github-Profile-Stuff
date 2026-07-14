import type { LanguageStat } from '../github';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, svgDocument } from './shared';

export interface LangCardOptions {
  username: string;
  languages: LanguageStat[];
  theme: Theme;
}

const WIDTH = 420;
const ROW_HEIGHT = 34;
const PAD_TOP = 56;
const PAD_X = 24;

export function renderLangCardSVG({ username, languages, theme }: LangCardOptions): string {
  const height = PAD_TOP + Math.max(languages.length, 1) * ROW_HEIGHT + 20;
  const totalBytes = languages.reduce((sum, l) => sum + l.bytes, 0) || 1;
  const barMaxWidth = WIDTH - PAD_X * 2 - 90;

  const rows = languages.length
    ? languages
        .map((lang, i) => {
          const y = PAD_TOP + i * ROW_HEIGHT;
          const pct = (lang.bytes / totalBytes) * 100;
          const barWidth = Math.max((lang.bytes / totalBytes) * barMaxWidth, 3);
          return `
            <text x="${PAD_X}" y="${y + 14}" font-size="12" font-weight="700" fill="${theme.primaryText}">${escapeXml(lang.name)}</text>
            <rect x="${PAD_X}" y="${y + 20}" width="${barMaxWidth}" height="7" rx="3.5" fill="${theme.grid}" />
            <rect x="${PAD_X}" y="${y + 20}" width="${barWidth}" height="7" rx="3.5" fill="${lang.color}" />
            <text x="${WIDTH - PAD_X}" y="${y + 14}" text-anchor="end" font-size="11" font-weight="700" fill="${theme.mutedText}">${pct.toFixed(1)}%</text>
          `;
        })
        .join('')
    : `<text x="${WIDTH / 2}" y="${PAD_TOP + 18}" text-anchor="middle" font-size="12" fill="${theme.mutedText}">No languages to display</text>`;

  const body = `
    ${cardBackground(WIDTH, height, theme)}
    <text x="${PAD_X}" y="32" font-size="16" font-weight="700" fill="${theme.primaryText}">${escapeXml(username)}'s Top Languages</text>
    ${rows}
  `;

  return svgDocument(WIDTH, height, body);
}
