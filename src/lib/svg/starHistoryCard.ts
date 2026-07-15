import type { StarHistoryPoint } from '../githubRepo';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, niceMax, smoothLinePath, svgDocument } from './shared';

export interface StarHistoryCardOptions {
  repoFullName: string;
  points: StarHistoryPoint[];
  theme: Theme;
}

const WIDTH = 860;
const HEIGHT = 300;
const PAD_LEFT = 54;
const PAD_RIGHT = 24;
const PAD_TOP = 54;
const PAD_BOTTOM = 40;
const GRID_STEPS = 5;

export function renderStarHistoryCardSVG({ repoFullName, points, theme }: StarHistoryCardOptions): string {
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  if (points.length === 0) {
    const body = `
      ${cardBackground(WIDTH, HEIGHT, theme)}
      <text x="${WIDTH / 2}" y="30" text-anchor="middle" font-size="18" font-weight="700" fill="${theme.primaryText}">${escapeXml(repoFullName)} Star History</text>
      <text x="${WIDTH / 2}" y="${HEIGHT / 2}" text-anchor="middle" font-size="13" fill="${theme.mutedText}">No stars yet — be the first!</text>
    `;
    return svgDocument(WIDTH, HEIGHT, body);
  }

  const times = points.map((p) => new Date(`${p.date}T00:00:00Z`).getTime());
  const minTime = Math.min(...times);
  const maxTime = Math.max(...times);
  const timeSpan = Math.max(1, maxTime - minTime);
  const maxCount = niceMax(Math.max(...points.map((p) => p.count)));

  const xFor = (time: number) => PAD_LEFT + ((time - minTime) / timeSpan) * plotWidth;
  const yFor = (count: number) => PAD_TOP + plotHeight * (1 - count / maxCount);

  const plotted: Array<[number, number]> = points.map((p, i) => [xFor(times[i]), yFor(p.count)]);

  const gridLines: string[] = [];
  const yLabels: string[] = [];
  for (let step = 0; step <= GRID_STEPS; step++) {
    const value = (maxCount / GRID_STEPS) * step;
    const y = yFor(value);
    gridLines.push(
      `<line x1="${PAD_LEFT}" y1="${y}" x2="${WIDTH - PAD_RIGHT}" y2="${y}" stroke="${theme.grid}" stroke-width="1" stroke-dasharray="3,4" />`,
    );
    yLabels.push(
      `<text x="${PAD_LEFT - 10}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="700" fill="${theme.mutedText}">${formatCompactNumber(Math.round(value))}</text>`,
    );
  }

  const dateLabelCount = 5;
  const xLabels: string[] = [];
  for (let i = 0; i < dateLabelCount; i++) {
    const time = minTime + (timeSpan * i) / (dateLabelCount - 1);
    const x = xFor(time);
    const label = new Date(time).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    xLabels.push(
      `<text x="${x}" y="${HEIGHT - PAD_BOTTOM + 20}" text-anchor="middle" font-size="10" fill="${theme.mutedText}">${label}</text>`,
    );
  }

  const linePath = smoothLinePath(plotted);
  const baselineY = PAD_TOP + plotHeight;
  const areaPath = `${linePath} L ${plotted[plotted.length - 1][0]} ${baselineY} L ${plotted[0][0]} ${baselineY} Z`;
  const gradientId = `starHistoryFill-${theme.name}`;

  const lastPoint = plotted[plotted.length - 1];

  const body = `
    ${cardBackground(WIDTH, HEIGHT, theme)}
    <defs>
      <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${theme.seriesArea}" stop-opacity="0.35" />
        <stop offset="100%" stop-color="${theme.seriesArea}" stop-opacity="0" />
      </linearGradient>
    </defs>
    <text x="${WIDTH / 2}" y="32" text-anchor="middle" font-size="18" font-weight="700" fill="${theme.primaryText}">${escapeXml(repoFullName)} Star History</text>
    ${gridLines.join('')}
    ${yLabels.join('')}
    <path d="${areaPath}" fill="url(#${gradientId})" stroke="none" />
    <path d="${linePath}" fill="none" stroke="${theme.series}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="${lastPoint[0]}" cy="${lastPoint[1]}" r="4.5" fill="${theme.series}" />
    ${xLabels.join('')}
    <text x="16" y="${PAD_TOP + plotHeight / 2}" text-anchor="middle" font-size="11" font-weight="700" fill="${theme.mutedText}" transform="rotate(-90 16 ${PAD_TOP + plotHeight / 2})">Stars</text>
  `;

  return svgDocument(WIDTH, HEIGHT, body);
}
