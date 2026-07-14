import type { ContributionDay } from '../github';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, niceMax, smoothLinePath, svgDocument } from './shared';

export interface CommitGraphOptions {
  username: string;
  days: ContributionDay[];
  theme: Theme;
}

const WIDTH = 860;
const HEIGHT = 300;
const PAD_LEFT = 48;
const PAD_RIGHT = 24;
const PAD_TOP = 54;
const PAD_BOTTOM = 48;
const GRID_STEPS = 5;

export function renderCommitGraphSVG({ username, days, theme }: CommitGraphOptions): string {
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const maxCount = Math.max(...days.map((d) => d.count), 0);
  const axisMax = niceMax(maxCount);

  const stepX = days.length > 1 ? plotWidth / (days.length - 1) : 0;
  const yFor = (count: number) => PAD_TOP + plotHeight * (1 - count / axisMax);
  const points: Array<[number, number]> = days.map((d, i) => [PAD_LEFT + i * stepX, yFor(d.count)]);

  const gridLines: string[] = [];
  const yLabels: string[] = [];
  for (let step = 0; step <= GRID_STEPS; step++) {
    const value = (axisMax / GRID_STEPS) * step;
    const y = yFor(value);
    gridLines.push(
      `<line x1="${PAD_LEFT}" y1="${y}" x2="${WIDTH - PAD_RIGHT}" y2="${y}" stroke="${theme.grid}" stroke-width="1" stroke-dasharray="3,4" />`,
    );
    yLabels.push(
      `<text x="${PAD_LEFT - 10}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="700" fill="${theme.mutedText}">${Math.round(value)}</text>`,
    );
  }

  const labelEvery = days.length > 40 ? 3 : days.length > 24 ? 2 : 1;
  const xLabels = days
    .map((d, i) => {
      if (i % labelEvery !== 0) return '';
      const dayNum = new Date(`${d.date}T00:00:00Z`).getUTCDate();
      return `<text x="${points[i][0]}" y="${HEIGHT - PAD_BOTTOM + 20}" text-anchor="middle" font-size="10" fill="${theme.mutedText}">${dayNum}</text>`;
    })
    .join('');

  const linePath = smoothLinePath(points);
  const baselineY = PAD_TOP + plotHeight;
  const areaPath = `${linePath} L ${points[points.length - 1][0]} ${baselineY} L ${points[0][0]} ${baselineY} Z`;

  const markers = points
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${theme.series}" />`)
    .join('');

  const gradientId = `graphFill-${theme.name}`;

  const body = `
    ${cardBackground(WIDTH, HEIGHT, theme)}
    <defs>
      <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${theme.seriesArea}" stop-opacity="0.35" />
        <stop offset="100%" stop-color="${theme.seriesArea}" stop-opacity="0" />
      </linearGradient>
    </defs>
    <text x="${WIDTH / 2}" y="32" text-anchor="middle" font-size="18" font-weight="700" fill="${theme.primaryText}">${escapeXml(username)}'s Contribution Graph</text>
    ${gridLines.join('')}
    ${yLabels.join('')}
    <path d="${areaPath}" fill="url(#${gradientId})" stroke="none" />
    <path d="${linePath}" fill="none" stroke="${theme.series}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    ${markers}
    ${xLabels}
    <text x="${PAD_LEFT + plotWidth / 2}" y="${HEIGHT - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="${theme.mutedText}">Days</text>
    <text x="16" y="${PAD_TOP + plotHeight / 2}" text-anchor="middle" font-size="11" font-weight="700" fill="${theme.mutedText}" transform="rotate(-90 16 ${PAD_TOP + plotHeight / 2})">Contributions</text>
  `;

  return svgDocument(WIDTH, HEIGHT, body);
}
