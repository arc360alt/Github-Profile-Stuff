import type { RepoInfo } from '../githubRepo';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, iconStat, svgDocument } from './shared';

export interface RepoStatsCardOptions {
  repoFullName: string;
  info: RepoInfo;
  theme: Theme;
}

const WIDTH = 460;
const HEIGHT = 190;

export function renderRepoStatsCardSVG({ repoFullName, info, theme }: RepoStatsCardOptions): string {
  const colX = [24, 24 + (WIDTH - 48) / 2];
  const rowY = [56, 120];

  const cells = [
    iconStat(colX[0], rowY[0], 'star', formatCompactNumber(info.stars), 'Stars', theme),
    iconStat(colX[1], rowY[0], 'fork', formatCompactNumber(info.forks), 'Forks', theme),
    iconStat(colX[0], rowY[1], 'issue', formatCompactNumber(info.openIssues), 'Open Issues', theme),
    iconStat(colX[1], rowY[1], 'eye', formatCompactNumber(info.watchers), 'Watchers', theme),
  ].join('');

  const subtitle = [info.language, info.licenseName].filter(Boolean).join(' · ');

  const body = `
    ${cardBackground(WIDTH, HEIGHT, theme)}
    <text x="24" y="30" font-size="16" font-weight="700" fill="${theme.primaryText}">${escapeXml(repoFullName)}</text>
    <text x="24" y="46" font-size="11" fill="${theme.mutedText}">${escapeXml(subtitle || 'Repository stats')}</text>
    ${cells}
  `;

  return svgDocument(WIDTH, HEIGHT, body);
}
