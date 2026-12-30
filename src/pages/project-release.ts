import type { APIRoute } from 'astro';
import { GitHubApiError } from '../lib/github';
import { getLatestRelease, safeGetRepoSlug } from '../lib/githubRepo';
import { renderReleaseCardSVG } from '../lib/svg/releaseCard';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));

  try {
    const slug = safeGetRepoSlug(url);
    const release = await getLatestRelease(slug);
    if (!release) {
      return svgErrorResponse(errorCard(460, 170, theme, `${slug.full} has no releases yet.`));
    }
    const svg = renderReleaseCardSVG({ repoFullName: slug.full, release, theme });
    return svgResponse(svg);
  } catch (err) {
    const message = err instanceof GitHubApiError ? err.message : 'Unexpected server error';
    return svgErrorResponse(errorCard(460, 170, theme, message));
  }
};
