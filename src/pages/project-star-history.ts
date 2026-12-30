import type { APIRoute } from 'astro';
import { GitHubApiError } from '../lib/github';
import { getStarHistory, safeGetRepoSlug } from '../lib/githubRepo';
import { renderStarHistoryCardSVG } from '../lib/svg/starHistoryCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const slug = safeGetRepoSlug(url);
    const history = await getStarHistory(slug);
    const svg = renderStarHistoryCardSVG({ repoFullName: slug.full, points: history.points, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    return svgErrorResponse(errorCard(860, 300, theme, message));
  }
};
