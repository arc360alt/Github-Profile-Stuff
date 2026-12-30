import type { APIRoute } from 'astro';
import { GitHubApiError } from '../lib/github';
import { getRepoInfo, safeGetRepoSlug } from '../lib/githubRepo';
import { renderRepoStatsCardSVG } from '../lib/svg/repoStatsCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const slug = safeGetRepoSlug(url);
    const info = await getRepoInfo(slug);
    const svg = renderRepoStatsCardSVG({ repoFullName: slug.full, info, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    return svgErrorResponse(errorCard(460, 190, theme, message));
  }
};
