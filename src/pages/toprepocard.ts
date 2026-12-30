import type { APIRoute } from 'astro';
import { GitHubApiError, getTopContributedRepo, safeGetUsername } from '../lib/github';
import { renderTopRepoCardSVG } from '../lib/svg/topRepoCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const username = await safeGetUsername(url);
    const repo = await getTopContributedRepo(username);
    if (!repo) {
      return svgErrorResponse(errorCard(480, 230, theme, `${username} has no repository commits yet.`));
    }
    const svg = renderTopRepoCardSVG({ username, repo, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    // Always 200: this is an <img src>, and browsers render nothing but a
    // broken-image icon for non-2xx responses regardless of body content.
    return svgErrorResponse(errorCard(480, 230, theme, message));
  }
};
