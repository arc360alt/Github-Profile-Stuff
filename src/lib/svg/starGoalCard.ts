import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, svgDocument } from './shared';
import { iconGlyph } from './icons';

export interface StarGoalCardOptions {
  repoFullName: string;
  stars: number;
  goal: number;
  theme: Theme;
}

const WIDTH = 500;
const HEIGHT = 170;

export function renderStarGoalCardSVG({ repoFullName, stars, goal, theme }: StarGoalCardOptions): string {
  const safeGoal = Math.max(1, goal);
  const pct = Math.min(1, stars / safeGoal);
  const reached = stars >= safeGoal;

  const barX = 24;
  const barY = 108;
  const barWidth = WIDTH - 48;
  const barHeight = 14;
  const fillWidth = Math.max(barHeight, barWidth * pct);

  const statusText = reached
    ? `Goal reached! 🎉`
    : `${formatCompactNumber(safeGoal - stars)} stars to go`;

  const body = `
    ${cardBackground(WIDTH, HEIGHT, theme)}
    <text x="24" y="30" font-size="15" font-weight="700" fill="${theme.primaryText}">${escapeXml(repoFullName)}</text>
    <text x="24" y="48" font-size="11" fill="${theme.mutedText}">Star Goal</text>

    ${iconGlyph('star', 24, 62, 22, theme.series)}
    <text x="54" y="80" font-size="26" font-weight="800" fill="${theme.primaryText}">${formatCompactNumber(stars)}</text>
    <text x="${WIDTH - 24}" y="80" text-anchor="end" font-size="14" fill="${theme.mutedText}">of ${formatCompactNumber(safeGoal)} goal</text>

    <rect x="${barX}" y="${barY}" width="${barWidth}" height="${barHeight}" rx="${barHeight / 2}" fill="${theme.grid}" />
    <rect x="${barX}" y="${barY}" width="${fillWidth}" height="${barHeight}" rx="${barHeight / 2}" fill="${reached ? theme.good : theme.series}" />

    <text x="${WIDTH / 2}" y="${barY + barHeight + 24}" text-anchor="middle" font-size="12" font-weight="700" fill="${reached ? theme.good : theme.mutedText}">${escapeXml(statusText)} (${Math.round(pct * 100)}%)</text>
  `;

  return svgDocument(WIDTH, HEIGHT, body);
}
