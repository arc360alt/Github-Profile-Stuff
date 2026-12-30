import type { APIRoute } from 'astro';
import { GitHubApiError } from '../lib/github';
import { getRepoInfo, safeGetRepoSlug } from '../lib/githubRepo';
import { DEFAULT_STAR_GOAL } from '../lib/projectWidgets';
import { renderStarGoalCardSVG } from '../lib/svg/starGoalCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

function parseGoal(raw: string | null): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : DEFAULT_STAR_GOAL;
}

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));
  const goal = parseGoal(url.searchParams.get('goal'));

  try {
    const slug = safeGetRepoSlug(url);
    const info = await getRepoInfo(slug);
    const svg = renderStarGoalCardSVG({ repoFullName: slug.full, stars: info.stars, goal, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    return svgErrorResponse(errorCard(500, 170, theme, message));
  }
};
