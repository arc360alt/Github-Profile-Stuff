import type { APIRoute } from 'astro';
import { GitHubApiError, getAchievementStats, safeGetUsername } from '../lib/github';
import { evaluateBadges } from '../lib/achievements';
import { renderBadgeCardSVG } from '../lib/svg/badgeCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const username = await safeGetUsername(url);
    const stats = await getAchievementStats(username);
    const badges = evaluateBadges(stats);
    const svg = renderBadgeCardSVG({ username, badges, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    // Always 200: this is an <img src>, and browsers render nothing but a
    // broken-image icon for non-2xx responses regardless of body content.
    return svgErrorResponse(errorCard(780, 380, theme, message));
  }
};
