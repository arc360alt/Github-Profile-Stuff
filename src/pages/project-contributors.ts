import type { APIRoute } from 'astro';
import { GitHubApiError } from '../lib/github';
import { getContributors, safeGetRepoSlug } from '../lib/githubRepo';
import { renderContributorsCardSVG } from '../lib/svg/contributorsCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const slug = safeGetRepoSlug(url);
    const contributors = await getContributors(slug, 8);
    const svg = renderContributorsCardSVG({ repoFullName: slug.full, contributors, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    return svgErrorResponse(errorCard(420, 260, theme, message));
  }
};
