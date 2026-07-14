import type { StreakInfo } from '../github';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, svgDocument } from './shared';
import { iconGlyph } from './icons';

export interface StreakCardOptions {
  username: string;
  periodContributions: number;
  periodDays: number;
  allTimeContributions: number;
  streak: StreakInfo;
  theme: Theme;
}

const WIDTH = 500;
const HEIGHT = 210;

function statColumn(
  centerX: number,
  value: string,
  label: string,
  sublabel: string,
  theme: Theme,
  valueColor: string,
): string {
  return `
    <text x="${centerX}" y="98" text-anchor="middle" font-size="34" font-weight="800" fill="${valueColor}">${escapeXml(value)}</text>
    <text x="${centerX}" y="122" text-anchor="middle" font-size="12" font-weight="700" fill="${theme.primaryText}">${escapeXml(label)}</text>
    <text x="${centerX}" y="140" text-anchor="middle" font-size="10" fill="${theme.mutedText}">${escapeXml(sublabel)}</text>
  `;
}

export function renderStreakCardSVG({
  username,
  periodContributions,
  periodDays,
  allTimeContributions,
  streak,
  theme,
}: StreakCardOptions): string {
  const colWidth = WIDTH / 3;
  const col1 = colWidth * 0.5;
  const col2 = colWidth * 1.5;
  const col3 = colWidth * 2.5;

  const streakRange =
    streak.currentStreak > 0 && streak.currentStreakStart && streak.currentStreakEnd
      ? `${streak.currentStreakStart} → ${streak.currentStreakEnd}`
      : 'No active streak';

  const body = `
    ${cardBackground(WIDTH, HEIGHT, theme)}
    <text x="${WIDTH / 2}" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="${theme.primaryText}">${escapeXml(username)}'s GitHub Stats</text>
    <line x1="${colWidth}" y1="56" x2="${colWidth}" y2="168" stroke="${theme.grid}" stroke-width="1" />
    <line x1="${colWidth * 2}" y1="56" x2="${colWidth * 2}" y2="168" stroke="${theme.grid}" stroke-width="1" />
    ${iconGlyph('flame', col1 - 11, 44, 22, theme.good)}
    ${statColumn(col1, String(streak.currentStreak), 'Current Streak', streakRange, theme, theme.good)}
    ${statColumn(col2, formatCompactNumber(periodContributions), `Last ${periodDays} Days`, 'Contributions', theme, theme.series)}
    ${statColumn(col3, formatCompactNumber(allTimeContributions), 'All-Time', 'Contributions', theme, theme.primaryText)}
    <text x="${WIDTH / 2}" y="192" text-anchor="middle" font-size="10" fill="${theme.mutedText}">Longest streak: ${streak.longestStreak} days</text>
  `;

  return svgDocument(WIDTH, HEIGHT, body);
}
