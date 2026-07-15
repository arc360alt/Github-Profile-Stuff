import type { CommitActivityWeek } from '../githubRepo';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, niceMax, svgDocument } from './shared';

export interface CommitActivityCardOptions {
  repoFullName: string;
  weeks: CommitActivityWeek[];
  totalCommits: number;
  theme: Theme;
}

const WIDTH = 860;
const HEIGHT = 280;
const PAD_LEFT = 54;
const PAD_RIGHT = 24;
const PAD_TOP = 56;
const PAD_BOTTOM = 40;
const GRID_STEPS = 4;

export function renderCommitActivityCardSVG({
  repoFullName,
  weeks,
  totalCommits,
  theme,
}: CommitActivityCardOptions): string {
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  if (weeks.length === 0) {
    const body = `
      ${cardBackground(WIDTH, HEIGHT, theme)}
      <text x="${WIDTH / 2}" y="30" text-anchor="middle" font-size="18" font-weight="700" fill="${theme.primaryText}">${escapeXml(repoFullName)} Commit Activity</text>
      <text x="${WIDTH / 2}" y="${HEIGHT / 2}" text-anchor="middle" font-size="13" fill="${theme.mutedText}">GitHub is still computing these stats — check back in a minute.</text>
    `;
    return svgDocument(WIDTH, HEIGHT, body);
  }

  const maxWeekly = niceMax(Math.max(...weeks.map((w) => w.total), 1));
  const barGap = 2;
  const barWidth = Math.max(2, plotWidth / weeks.length - barGap);

  const gridLines: string[] = [];
  const yLabels: string[] = [];
  for (let step = 0; step <= GRID_STEPS; step++) {
    const value = (maxWeekly / GRID_STEPS) * step;
    const y = PAD_TOP + plotHeight * (1 - value / maxWeekly);
    gridLines.push(
      `<line x1="${PAD_LEFT}" y1="${y}" x2="${WIDTH - PAD_RIGHT}" y2="${y}" stroke="${theme.grid}" stroke-width="1" stroke-dasharray="3,4" />`,
    );
    yLabels.push(
      `<text x="${PAD_LEFT - 10}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="700" fill="${theme.mutedText}">${Math.round(value)}</text>`,
    );
  }

  const baselineY = PAD_TOP + plotHeight;
  const bars = weeks
    .map((w, i) => {
      const x = PAD_LEFT + i * (barWidth + barGap);
      const barHeight = Math.max(1, (w.total / maxWeekly) * plotHeight);
      const y = baselineY - barHeight;
      return `<rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="1.5" fill="${theme.series}" />`;
    })
    .join('');

  const labelEvery = Math.ceil(weeks.length / 6);
  const xLabels = weeks
    .map((w, i) => {
      if (i % labelEvery !== 0) return '';
      const x = PAD_LEFT + i * (barWidth + barGap) + barWidth / 2;
      const label = new Date(`${w.weekStart}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short' });
      return `<text x="${x}" y="${HEIGHT - PAD_BOTTOM + 20}" text-anchor="middle" font-size="10" fill="${theme.mutedText}">${label}</text>`;
    })
    .join('');

  const body = `
    ${cardBackground(WIDTH, HEIGHT, theme)}
    <text x="${WIDTH / 2}" y="30" text-anchor="middle" font-size="18" font-weight="700" fill="${theme.primaryText}">${escapeXml(repoFullName)} Commit Activity</text>
    <text x="${WIDTH / 2}" y="46" text-anchor="middle" font-size="11" fill="${theme.mutedText}">${formatCompactNumber(totalCommits)} commits in the last year</text>
    ${gridLines.join('')}
    ${yLabels.join('')}
    ${bars}
    ${xLabels}
  `;

  return svgDocument(WIDTH, HEIGHT, body);
}
