import type { RepoStats } from '../github';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, iconStat, svgDocument } from './shared';

export interface RepoCardOptions {
  username: string;
  stats: RepoStats;
  theme: Theme;
}

const WIDTH = 460;
const HEIGHT = 170;

export function renderRepoCardSVG({ username, stats, theme }: RepoCardOptions): string {
  const colX = [24, 24 + (WIDTH - 48) / 2];
  const rowY = [46, 110];

  const cells = [
    iconStat(colX[0], rowY[0], 'repo', formatCompactNumber(stats.publicRepos), 'Public Repos', theme),
    iconStat(colX[1], rowY[0], 'star', formatCompactNumber(stats.totalStars), 'Total Stars', theme),
    iconStat(colX[0], rowY[1], 'fork', formatCompactNumber(stats.totalForks), 'Total Forks', theme),
    iconStat(colX[1], rowY[1], 'people', formatCompactNumber(stats.followers), 'Followers', theme),
  ].join('');

  const body = `
    ${cardBackground(WIDTH, HEIGHT, theme)}
    <text x="24" y="30" font-size="16" font-weight="700" fill="${theme.primaryText}">${escapeXml(username)}'s Repository Stats</text>
    ${cells}
  `;

  return svgDocument(WIDTH, HEIGHT, body);
}
