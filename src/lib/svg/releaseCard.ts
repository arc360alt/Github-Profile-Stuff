import type { LatestRelease } from '../githubRepo';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, iconStat, svgDocument } from './shared';

export interface ReleaseCardOptions {
  repoFullName: string;
  release: LatestRelease;
  theme: Theme;
}

const WIDTH = 460;
const HEIGHT = 170;

export function renderReleaseCardSVG({ repoFullName, release, theme }: ReleaseCardOptions): string {
  const publishedLabel = new Date(release.publishedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const cells = [
    iconStat(24, 100, 'tag', release.tagName, 'Latest Version', theme, theme.good),
    iconStat(24 + (WIDTH - 48) / 2, 100, 'bolt', formatCompactNumber(release.downloadCount), 'Downloads', theme),
  ].join('');

  const body = `
    ${cardBackground(WIDTH, HEIGHT, theme)}
    <text x="24" y="30" font-size="16" font-weight="700" fill="${theme.primaryText}">${escapeXml(repoFullName)}</text>
    <text x="24" y="46" font-size="11" fill="${theme.mutedText}">${escapeXml(release.name || release.tagName)} · released ${escapeXml(publishedLabel)}</text>
    ${cells}
  `;

  return svgDocument(WIDTH, HEIGHT, body);
}
