import type { RenderContext } from './types';

/** Replaces {{username}}, {{name}}, and {{bio}} tokens with live values from the loaded GitHub profile. */
export function applyPlaceholders(text: string, ctx: RenderContext): string {
  return text
    .replaceAll('{{username}}', ctx.username || 'your-username')
    .replaceAll('{{name}}', ctx.name || ctx.username || 'Your Name')
    .replaceAll('{{bio}}', ctx.bio || 'Tell people a little about yourself here.');
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface GitHubPublicProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string;
}

/**
 * Looks up basic public profile info directly from GitHub's REST API, client-side.
 * No server round trip or token needed — this is the same public data shown on a
 * user's profile page, and GitHub allows a modest number of unauthenticated requests.
 */
export async function fetchPublicProfile(username: string): Promise<GitHubPublicProfile> {
  const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (res.status === 404) throw new Error('GitHub user not found.');
  if (!res.ok) throw new Error(`GitHub API request failed (${res.status}).`);
  const data = await res.json();
  return {
    login: data.login,
    name: data.name ?? null,
    bio: data.bio ?? null,
    avatarUrl: data.avatar_url,
  };
}
