import type { APIRoute } from 'astro';
import { GitHubApiError, getRepoStats, safeGetUsername } from '../lib/github';
import { renderRepoCardSVG } from '../lib/svg/repoCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const username = await safeGetUsername(url);
    const stats = await getRepoStats(username);
    const svg = renderRepoCardSVG({ username, stats, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    // Always 200: this is an <img src>, and browsers render nothing but a
    // broken-image icon for non-2xx responses regardless of body content.
    return svgErrorResponse(errorCard(460, 170, theme, message));
  }
};
