import type { APIRoute } from 'astro';
import { GitHubApiError } from '../lib/github';
import { getCommitActivity, safeGetRepoSlug } from '../lib/githubRepo';
import { renderCommitActivityCardSVG } from '../lib/svg/commitActivityCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const slug = safeGetRepoSlug(url);
    const activity = await getCommitActivity(slug);
    const svg = renderCommitActivityCardSVG({
      repoFullName: slug.full,
      weeks: activity.weeks,
      totalCommits: activity.totalCommits,
      theme,
    });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    return svgErrorResponse(errorCard(860, 280, theme, message));
  }
};
