import type { APIRoute } from 'astro';
import { GitHubApiError, getAllTimeStats, getLastNDaysContributions, safeGetUsername } from '../lib/github';
import { renderStreakCardSVG } from '../lib/svg/streakCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

const PERIOD_DAYS = 30;

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const username = await safeGetUsername(url);
    const [period, allTime] = await Promise.all([
      getLastNDaysContributions(username, PERIOD_DAYS),
      getAllTimeStats(username),
    ]);

    const svg = renderStreakCardSVG({
      username,
      periodContributions: period.totalContributions,
      periodDays: PERIOD_DAYS,
      allTimeContributions: allTime.totalContributions,
      streak: allTime.streak,
      theme,
    });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    // Always 200: this is an <img src>, and browsers render nothing but a
    // broken-image icon for non-2xx responses regardless of body content.
    return svgErrorResponse(errorCard(500, 210, theme, message));
  }
};
