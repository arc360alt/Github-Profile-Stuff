import type { APIRoute } from 'astro';
import { githubToken } from '../lib/github';

/**
 * Diagnostic: reports whether the server's GITHUB_TOKEN works, without ever
 * revealing it. Hits /rate_limit, which doesn't count against the quota.
 */
export const GET: APIRoute = async () => {
  const runtimeSet = typeof process !== 'undefined' && !!process.env?.GITHUB_TOKEN;
  const token = githubToken();

  const body: Record<string, unknown> = {
    tokenPresent: !!token,
    source: runtimeSet ? 'runtime (process.env)' : token ? 'build-time (import.meta.env)' : 'none',
    tokenPrefix: token ? token.slice(0, 4) : null,
    tokenLength: token?.length ?? 0,
    vercelEnv: typeof process !== 'undefined' ? process.env?.VERCEL_ENV ?? null : null,
  };

  if (token) {
    try {
      const res = await fetch('https://api.github.com/rate_limit', {
        headers: {
          Authorization: `Bearer ${token}`,
          'User-Agent': 'github-profile-widgets',
          Accept: 'application/vnd.github+json',
        },
      });
      body.githubStatus = res.status;
      body.tokenValid = res.ok;
      if (res.ok) {
        const json = (await res.json()) as { resources?: { graphql?: { remaining: number; limit: number } } };
        body.graphqlRemaining = json.resources?.graphql?.remaining;
        body.graphqlLimit = json.resources?.graphql?.limit;
      } else {
        body.githubMessage = ((await res.json().catch(() => ({}))) as { message?: string }).message;
      }
    } catch (err) {
      body.githubError = String(err);
    }
  }

  return new Response(JSON.stringify(body, null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};
