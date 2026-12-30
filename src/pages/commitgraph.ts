import type { APIRoute } from 'astro';
import { GitHubApiError, getLastNDaysContributions, safeGetUsername } from '../lib/github';
import { renderCommitGraphSVG } from '../lib/svg/commitGraph';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

function clampDays(raw: string | null): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return 30;
  return Math.min(90, Math.max(7, Math.round(parsed)));
}

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));
  const days = clampDays(url.searchParams.get('days'));

  try {
    const username = await safeGetUsername(url);
    const range = await getLastNDaysContributions(username, days);
    const svg = renderCommitGraphSVG({ username, days: range.days, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    // Always 200: this is an <img src>, and browsers render nothing but a
    // broken-image icon for non-2xx responses regardless of body content.
    return svgErrorResponse(errorCard(860, 300, theme, message));
  }
};
