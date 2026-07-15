import { cached, TTL } from './cache';
import { GitHubApiError } from './github';

function githubToken(): string | undefined {
  return import.meta.env.GITHUB_TOKEN;
}

function restHeaders(accept = 'application/vnd.github+json'): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: accept,
    'User-Agent': 'github-profile-widgets',
  };
  const token = githubToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function rest<T>(path: string, accept?: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, { headers: restHeaders(accept) });
  if (res.status === 404) {
    throw new GitHubApiError('Repository not found. Check the owner/repo spelling and that it is public.', 404);
  }
  if (!res.ok) {
    throw new GitHubApiError(`GitHub API request failed (${res.status})`, res.status);
  }
  return (await res.json()) as T;
}

export interface RepoSlug {
  owner: string;
  name: string;
  full: string;
}

const REPO_SLUG_RE = /^([a-zA-Z0-9-]{1,39})\/([a-zA-Z0-9._-]{1,100})$/;

export function safeGetRepoSlug(url: URL): RepoSlug {
  const raw = url.searchParams.get('repo');
  if (!raw) throw new GitHubApiError('Missing ?repo=owner/name parameter');
  const match = REPO_SLUG_RE.exec(raw.trim());
  if (!match) throw new GitHubApiError('Invalid ?repo= value — expected the form owner/repo-name');
  return { owner: match[1], name: match[2], full: `${match[1]}/${match[2]}` };
}

export interface RepoInfo {
  fullName: string;
  description: string | null;
  htmlUrl: string;
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;
  language: string | null;
  licenseName: string | null;
  defaultBranch: string;
  createdAt: string;
  pushedAt: string;
}

interface RestRepoResponse {
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  subscribers_count: number;
  language: string | null;
  license: { name: string } | null;
  default_branch: string;
  created_at: string;
  pushed_at: string;
}

export async function getRepoInfo(slug: RepoSlug): Promise<RepoInfo> {
  return cached(`repoinfo:${slug.full}`, TTL.REPO, async () => {
    const data = await rest<RestRepoResponse>(`/repos/${slug.full}`);
    return {
      fullName: data.full_name,
      description: data.description,
      htmlUrl: data.html_url,
      stars: data.stargazers_count,
      forks: data.forks_count,
      openIssues: data.open_issues_count,
      watchers: data.subscribers_count,
      language: data.language,
      licenseName: data.license?.name ?? null,
      defaultBranch: data.default_branch,
      createdAt: data.created_at,
      pushedAt: data.pushed_at,
    };
  });
}

export interface StarHistoryPoint {
  date: string;
  count: number;
}

export interface StarHistory {
  points: StarHistoryPoint[];
  totalStars: number;
}

interface StarredStargazer {
  starred_at: string;
}

const STAR_SAMPLE_PAGES = 24;
const STARGAZERS_PER_PAGE = 100;

async function fetchStargazersPage(slug: RepoSlug, page: number): Promise<StarredStargazer[]> {
  return rest<StarredStargazer[]>(
    `/repos/${slug.full}/stargazers?per_page=${STARGAZERS_PER_PAGE}&page=${page}`,
    'application/vnd.github.star+json',
  );
}

export async function getStarHistory(slug: RepoSlug): Promise<StarHistory> {
  return cached(`starhistory:${slug.full}`, TTL.STATIC, async () => {
    const info = await getRepoInfo(slug);
    const total = info.stars;
    if (total === 0) return { points: [], totalStars: 0 };

    const totalPages = Math.max(1, Math.ceil(total / STARGAZERS_PER_PAGE));
    const points: StarHistoryPoint[] = [];

    if (totalPages === 1) {
      const stars = await fetchStargazersPage(slug, 1);
      stars.forEach((s, i) => points.push({ date: s.starred_at.slice(0, 10), count: i + 1 }));
    } else {
      const sampleCount = Math.min(STAR_SAMPLE_PAGES, totalPages);
      const pages = new Set<number>();
      for (let i = 0; i < sampleCount; i++) {
        pages.add(1 + Math.round((i * (totalPages - 1)) / (sampleCount - 1)));
      }
      const sortedPages = [...pages].sort((a, b) => a - b);

      const samples = await Promise.all(
        sortedPages.map(async (page) => {
          const stars = await fetchStargazersPage(slug, page);
          return stars[0] ? { date: stars[0].starred_at.slice(0, 10), count: (page - 1) * STARGAZERS_PER_PAGE + 1 } : null;
        }),
      );
      for (const point of samples) if (point) points.push(point);
    }

    const today = new Date().toISOString().slice(0, 10);
    if (points.length === 0 || points[points.length - 1].count < total) {
      points.push({ date: today, count: total });
    }

    return { points, totalStars: total };
  });
}

export interface Contributor {
  login: string;
  contributions: number;
}

interface RestContributor {
  login: string;
  contributions: number;
  type: string;
}

export async function getContributors(slug: RepoSlug, limit = 8): Promise<Contributor[]> {
  return cached(`contributors:${slug.full}:${limit}`, TTL.REPO, async () => {
    const data = await rest<RestContributor[]>(`/repos/${slug.full}/contributors?per_page=${limit}&anon=false`);
    return data
      .filter((c) => c.type === 'User')
      .slice(0, limit)
      .map((c) => ({ login: c.login, contributions: c.contributions }));
  });
}

export interface CommitActivityWeek {
  weekStart: string;
  total: number;
}

export interface CommitActivity {
  weeks: CommitActivityWeek[];
  totalCommits: number;
  pending: boolean;
}

interface RestCommitActivityWeek {
  week: number;
  total: number;
}

export async function getCommitActivity(slug: RepoSlug): Promise<CommitActivity> {
  return cached(`commitactivity:${slug.full}`, TTL.STATIC, async () => {
    const res = await fetch(`https://api.github.com/repos/${slug.full}/stats/commit_activity`, {
      headers: restHeaders(),
    });
    if (res.status === 202) {
      return { weeks: [], totalCommits: 0, pending: true };
    }
    if (res.status === 404) {
      throw new GitHubApiError('Repository not found. Check the owner/repo spelling and that it is public.', 404);
    }
    if (!res.ok) {
      throw new GitHubApiError(`GitHub API request failed (${res.status})`, res.status);
    }
    const data = (await res.json()) as RestCommitActivityWeek[];
    const weeks = data.map((w) => ({ weekStart: new Date(w.week * 1000).toISOString().slice(0, 10), total: w.total }));
    return { weeks, totalCommits: weeks.reduce((sum, w) => sum + w.total, 0), pending: false };
  });
}

export interface LatestRelease {
  tagName: string;
  name: string | null;
  publishedAt: string;
  htmlUrl: string;
  assetCount: number;
  downloadCount: number;
}

interface RestReleaseAsset {
  download_count: number;
}

interface RestRelease {
  tag_name: string;
  name: string | null;
  published_at: string;
  html_url: string;
  assets: RestReleaseAsset[];
}

export async function getLatestRelease(slug: RepoSlug): Promise<LatestRelease | null> {
  return cached(`latestrelease:${slug.full}`, TTL.REPO, async () => {
    const res = await fetch(`https://api.github.com/repos/${slug.full}/releases/latest`, {
      headers: restHeaders(),
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      throw new GitHubApiError(`GitHub API request failed (${res.status})`, res.status);
    }
    const data = (await res.json()) as RestRelease;
    return {
      tagName: data.tag_name,
      name: data.name,
      publishedAt: data.published_at,
      htmlUrl: data.html_url,
      assetCount: data.assets.length,
      downloadCount: data.assets.reduce((sum, a) => sum + a.download_count, 0),
    };
  });
}
