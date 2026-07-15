import { escapeHtml } from '../blockShared';
import type { ProjectContext } from './types';

export { escapeHtml };

/** Replaces {{repo}}, {{owner}}, {{name}}, and {{description}} tokens with live values from the loaded repo. */
export function applyProjectPlaceholders(text: string, ctx: ProjectContext): string {
  return text
    .replaceAll('{{repo}}', ctx.repo || 'owner/repo')
    .replaceAll('{{owner}}', ctx.owner || 'owner')
    .replaceAll('{{name}}', ctx.name || 'project-name')
    .replaceAll('{{description}}', ctx.description || 'A short description of your project.');
}

export interface GitHubPublicRepo {
  fullName: string;
  name: string;
  owner: string;
  description: string | null;
}

/**
 * Looks up basic public repo info directly from GitHub's REST API, client-side.
 * No server round trip or token needed — mirrors fetchPublicProfile for repos.
 */
export async function fetchPublicRepo(repoSlug: string): Promise<GitHubPublicRepo> {
  const res = await fetch(`https://api.github.com/repos/${repoSlug}`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (res.status === 404) throw new Error('Repository not found.');
  if (!res.ok) throw new Error(`GitHub API request failed (${res.status}).`);
  const data = await res.json();
  return {
    fullName: data.full_name,
    name: data.name,
    owner: data.owner?.login ?? '',
    description: data.description ?? null,
  };
}
