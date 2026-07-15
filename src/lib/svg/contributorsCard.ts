import type { Contributor } from '../githubRepo';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, svgDocument } from './shared';

export interface ContributorsCardOptions {
  repoFullName: string;
  contributors: Contributor[];
  theme: Theme;
}

const WIDTH = 420;
const ROW_HEIGHT = 34;
const PAD_TOP = 56;
const PAD_X = 24;

export function renderContributorsCardSVG({ repoFullName, contributors, theme }: ContributorsCardOptions): string {
  const height = PAD_TOP + Math.max(contributors.length, 1) * ROW_HEIGHT + 20;
  const maxContributions = Math.max(...contributors.map((c) => c.contributions), 1);
  const barMaxWidth = WIDTH - PAD_X * 2 - 90;

  const rows = contributors.length
    ? contributors
        .map((c, i) => {
          const y = PAD_TOP + i * ROW_HEIGHT;
          const barWidth = Math.max((c.contributions / maxContributions) * barMaxWidth, 3);
          return `
            <text x="${PAD_X}" y="${y + 14}" font-size="12" font-weight="700" fill="${theme.primaryText}">${escapeXml(c.login)}</text>
            <rect x="${PAD_X}" y="${y + 20}" width="${barMaxWidth}" height="7" rx="3.5" fill="${theme.grid}" />
            <rect x="${PAD_X}" y="${y + 20}" width="${barWidth}" height="7" rx="3.5" fill="${theme.series}" />
            <text x="${WIDTH - PAD_X}" y="${y + 14}" text-anchor="end" font-size="11" font-weight="700" fill="${theme.mutedText}">${formatCompactNumber(c.contributions)}</text>
          `;
        })
        .join('')
    : `<text x="${WIDTH / 2}" y="${PAD_TOP + 18}" text-anchor="middle" font-size="12" fill="${theme.mutedText}">No contributors found</text>`;

  const body = `
    ${cardBackground(WIDTH, height, theme)}
    <text x="${PAD_X}" y="32" font-size="16" font-weight="700" fill="${theme.primaryText}">${escapeXml(repoFullName)} Contributors</text>
    ${rows}
  `;

  return svgDocument(WIDTH, height, body);
}
