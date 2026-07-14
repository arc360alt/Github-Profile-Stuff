import type { TopRepo } from '../github';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, iconStat, svgDocument, wrapText } from './shared';

export interface TopRepoCardOptions {
  username: string;
  repo: TopRepo;
  theme: Theme;
}

const WIDTH = 480;
const HEIGHT = 230;

export function renderTopRepoCardSVG({ username, repo, theme }: TopRepoCardOptions): string {
  const descriptionLines = repo.description ? wrapText(repo.description, 62, 2) : [];
  const description = descriptionLines
    .map(
      (line, i) =>
        `<text x="24" y="${74 + i * 16}" font-size="12" fill="${theme.secondaryText}">${escapeXml(line)}</text>`,
    )
    .join('');

  const colX = [24, 24 + (WIDTH - 48) / 3, 24 + ((WIDTH - 48) / 3) * 2];
  const statsY = descriptionLines.length > 0 ? 108 : 88;

  const languageY = statsY + 66;
  const language = repo.primaryLanguage
    ? `
      <circle cx="30" cy="${languageY - 4}" r="5" fill="${repo.primaryLanguage.color ?? theme.series}" />
      <text x="42" y="${languageY}" font-size="12" fill="${theme.secondaryText}">${escapeXml(repo.primaryLanguage.name)}</text>
    `
    : '';

  const height = Math.max(HEIGHT, languageY + 20);

  const body = `
    ${cardBackground(WIDTH, height, theme)}
    <text x="24" y="30" font-size="15" font-weight="700" fill="${theme.primaryText}">${escapeXml(username)}'s Top Contributed Repo</text>
    <text x="24" y="52" font-size="17" font-weight="800" fill="${theme.series}">${escapeXml(repo.nameWithOwner)}</text>
    ${description}
    ${iconStat(colX[0], statsY, 'commit', formatCompactNumber(repo.commitCount), 'Your Commits', theme)}
    ${iconStat(colX[1], statsY, 'star', formatCompactNumber(repo.stargazerCount), 'Stars', theme)}
    ${iconStat(colX[2], statsY, 'fork', formatCompactNumber(repo.forkCount), 'Forks', theme)}
    ${language}
  `;

  return svgDocument(WIDTH, height, body);
}
