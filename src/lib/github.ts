import { cached, TTL } from './cache';

export class GitHubApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
  }
}

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface ContributionRange {
  totalContributions: number;
  days: ContributionDay[];
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  createdAt: string;
  followers: number;
  publicRepos: number;
}

export interface StreakInfo {
  currentStreak: number;
  currentStreakStart: string | null;
  currentStreakEnd: string | null;
  longestStreak: number;
  longestStreakStart: string | null;
  longestStreakEnd: string | null;
}

export interface AllTimeStats {
  totalContributions: number;
  streak: StreakInfo;
  firstYear: number;
}

export interface LanguageStat {
  name: string;
  color: string;
  bytes: number;
}

export interface RepoStats {
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  followers: number;
}

export interface RepoSummary {
  nameWithOwner: string;
  url: string;
  description: string | null;
  stargazerCount: number;
  forkCount: number;
  primaryLanguage: { name: string; color: string | null } | null;
}

export interface TopRepo extends RepoSummary {
  commitCount: number;
}

export interface AchievementStats {
  commits: number;
  contributions: number;
  currentStreak: number;
  longestStreak: number;
  repos: number;
  stars: number;
  forks: number;
  followers: number;
  prsOpened: number;
  prsMerged: number;
  reviews: number;
  repositoriesContributedTo: number;
  accountCreatedAt: string;
}

/**
 * Resolve the GitHub token at *runtime*.
 *
 * `import.meta.env.X` is statically inlined by Vite at build time, so a token
 * that was rotated/expired after the last build would keep being sent forever
 * (→ permanent 401s). Prefer `process.env`, which is read per request on the
 * server, and fall back to the build-time value for local dev. The value is
 * also sanitized: stray whitespace, surrounding quotes, or an accidental
 * `GITHUB_TOKEN=` / `Bearer ` prefix pasted into a dashboard all cause 401s.
 */
export function githubToken(): string | undefined {
  const runtime = typeof process !== 'undefined' ? process.env?.GITHUB_TOKEN : undefined;
  const raw = runtime || import.meta.env.GITHUB_TOKEN;
  if (!raw) return undefined;
  const token = raw
    .trim()
    .replace(/^GITHUB_TOKEN\s*=\s*/i, '')
    .replace(/^["']|["']$/g, '')
    .replace(/^(bearer|token)\s+/i, '')
    .trim();
  return token || undefined;
}

function assertToken(): string {
  const token = githubToken();
  if (!token) {
    throw new GitHubApiError(
      'Server is missing GITHUB_TOKEN. Set it in your .env file (see .env.example) to enable contribution data.',
    );
  }
  return token;
}

async function graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const token = assertToken();
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'github-profile-widgets',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (res.status === 401) {
    throw new GitHubApiError(
      'GitHub rejected GITHUB_TOKEN (401) — it is invalid, expired or revoked. Generate a new token and redeploy.',
      401,
    );
  }
  if (!res.ok) {
    throw new GitHubApiError(`GitHub GraphQL request failed (${res.status})`, res.status);
  }

  const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length) {
    const message = json.errors[0].message;
    if (/could not be found/i.test(message)) {
      throw new GitHubApiError(`GitHub user not found`, 404);
    }
    throw new GitHubApiError(message);
  }
  if (!json.data) {
    throw new GitHubApiError('GitHub GraphQL response had no data');
  }
  return json.data;
}

function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

interface CalendarResponse {
  user: {
    createdAt: string;
    followers: { totalCount: number };
    avatarUrl: string;
    name: string | null;
    login: string;
  } | null;
}

export async function getProfile(username: string): Promise<GitHubProfile> {
  return cached(`profile:${username}`, TTL.PROFILE, async () => {
    const data = await graphql<CalendarResponse & { user: (CalendarResponse['user'] & { repositories: { totalCount: number } }) }>(
      `
      query ($login: String!) {
        user(login: $login) {
          login
          name
          avatarUrl
          createdAt
          followers { totalCount }
          repositories(ownerAffiliations: OWNER, isFork: false) { totalCount }
        }
      }
      `,
      { login: username },
    );

    if (!data.user) throw new GitHubApiError('GitHub user not found', 404);

    return {
      login: data.user.login,
      name: data.user.name,
      avatarUrl: data.user.avatarUrl,
      createdAt: data.user.createdAt,
      followers: data.user.followers.totalCount,
      publicRepos: data.user.repositories.totalCount,
    };
  });
}

interface RangeResponse {
  user: {
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
        weeks: Array<{ contributionDays: Array<{ date: string; contributionCount: number }> }>;
      };
    };
  } | null;
}

async function fetchContributionRange(
  username: string,
  from: Date,
  to: Date,
): Promise<ContributionRange> {
  const data = await graphql<RangeResponse>(
    `
    query ($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
    `,
    { login: username, from: from.toISOString(), to: to.toISOString() },
  );

  if (!data.user) throw new GitHubApiError('GitHub user not found', 404);

  const calendar = data.user.contributionsCollection.contributionCalendar;
  const days: ContributionDay[] = calendar.weeks.flatMap((week) =>
    week.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
  );

  return { totalContributions: calendar.totalContributions, days };
}

export async function getLastNDaysContributions(
  username: string,
  days: number,
): Promise<ContributionRange> {
  return cached(`range:${username}:${days}`, TTL.CONTRIBUTIONS, async () => {
    const to = new Date();
    const from = new Date(to);
    from.setUTCDate(from.getUTCDate() - (days - 1));
    const range = await fetchContributionRange(username, from, to);
    // Trim/pad so callers always get exactly `days` entries ending today.
    const byDate = new Map(range.days.map((d) => [d.date, d.count]));
    const trimmed: ContributionDay[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(to);
      d.setUTCDate(d.getUTCDate() - i);
      const key = toISODate(d);
      trimmed.push({ date: key, count: byDate.get(key) ?? 0 });
    }
    return { totalContributions: range.totalContributions, days: trimmed };
  });
}

export function computeStreaks(days: ContributionDay[]): StreakInfo {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const today = toISODate(new Date());

  let longestStreak = 0;
  let longestStart: string | null = null;
  let longestEnd: string | null = null;
  let runStart: string | null = null;
  let runLength = 0;

  for (const day of sorted) {
    if (day.count > 0) {
      if (runLength === 0) runStart = day.date;
      runLength += 1;
      if (runLength > longestStreak) {
        longestStreak = runLength;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      runLength = 0;
      runStart = null;
    }
  }

  let currentStreak = 0;
  let currentStart: string | null = null;
  let currentEnd: string | null = null;
  for (let i = sorted.length - 1; i >= 0; i--) {
    const day = sorted[i];
    if (day.count > 0) {
      currentStreak += 1;
      currentStart = day.date;
      if (!currentEnd) currentEnd = day.date;
    } else if (day.date === today) {
      // Today not having a contribution yet doesn't break the streak.
      continue;
    } else {
      break;
    }
  }

  return {
    currentStreak,
    currentStreakStart: currentStreak > 0 ? currentStart : null,
    currentStreakEnd: currentStreak > 0 ? currentEnd : null,
    longestStreak,
    longestStreakStart: longestStart,
    longestStreakEnd: longestEnd,
  };
}

interface YearBlock {
  contributionCalendar: {
    totalContributions: number;
    weeks: Array<{ contributionDays: Array<{ date: string; contributionCount: number }> }>;
  };
  totalCommitContributions: number;
  totalPullRequestReviewContributions: number;
  commitContributionsByRepository: Array<{
    repository: RepoSummary;
    contributions: { totalCount: number };
  }>;
}

export interface YearlyAggregate {
  totalContributions: number;
  totalCommitContributions: number;
  totalPullRequestReviewContributions: number;
  days: ContributionDay[];
  repoCommits: Map<string, { repo: RepoSummary; commitCount: number }>;
}

function buildYearlyQuery(years: number[]): string {
  const varDefs = years.map((y) => `$from${y}: DateTime!, $to${y}: DateTime!`).join(', ');
  const blocks = years
    .map(
      (year) => `
      y${year}: contributionsCollection(from: $from${year}, to: $to${year}) {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
        totalCommitContributions
        totalPullRequestReviewContributions
        commitContributionsByRepository(maxRepositories: 25) {
          repository {
            nameWithOwner
            url
            description
            stargazerCount
            forkCount
            primaryLanguage { name color }
          }
          contributions { totalCount }
        }
      }
    `,
    )
    .join('\n');

  return `query ($login: String!, ${varDefs}) { user(login: $login) { ${blocks} } }`;
}

async function fetchYearlyAggregate(username: string): Promise<YearlyAggregate> {
  const profile = await getProfile(username);
  const firstYear = new Date(profile.createdAt).getUTCFullYear();
  const currentYear = new Date().getUTCFullYear();
  const years: number[] = [];
  for (let y = firstYear; y <= currentYear; y++) years.push(y);

  const now = new Date();
  const variables: Record<string, unknown> = { login: username };
  for (const year of years) {
    const from = new Date(Date.UTC(year, 0, 1));
    const to = year === currentYear ? now : new Date(Date.UTC(year, 11, 31, 23, 59, 59));
    variables[`from${year}`] = from.toISOString();
    variables[`to${year}`] = to.toISOString();
  }

  const data = await graphql<{ user: Record<string, YearBlock> | null }>(
    buildYearlyQuery(years),
    variables,
  );
  if (!data.user) throw new GitHubApiError('GitHub user not found', 404);

  let totalContributions = 0;
  let totalCommitContributions = 0;
  let totalPullRequestReviewContributions = 0;
  const days: ContributionDay[] = [];
  const repoCommits = new Map<string, { repo: RepoSummary; commitCount: number }>();

  for (const year of years) {
    const block = data.user[`y${year}`];
    totalContributions += block.contributionCalendar.totalContributions;
    totalCommitContributions += block.totalCommitContributions;
    totalPullRequestReviewContributions += block.totalPullRequestReviewContributions;

    for (const week of block.contributionCalendar.weeks) {
      for (const day of week.contributionDays) {
        days.push({ date: day.date, count: day.contributionCount });
      }
    }

    for (const entry of block.commitContributionsByRepository) {
      const key = entry.repository.nameWithOwner;
      const existing = repoCommits.get(key);
      if (existing) {
        existing.commitCount += entry.contributions.totalCount;
      } else {
        repoCommits.set(key, { repo: entry.repository, commitCount: entry.contributions.totalCount });
      }
    }
  }

  return { totalContributions, totalCommitContributions, totalPullRequestReviewContributions, days, repoCommits };
}

async function getYearlyAggregate(username: string): Promise<YearlyAggregate> {
  return cached(`yearly:${username}`, TTL.ALL_TIME_STATS, () => fetchYearlyAggregate(username));
}

export async function getAllTimeStats(username: string): Promise<AllTimeStats> {
  const profile = await getProfile(username);
  const firstYear = new Date(profile.createdAt).getUTCFullYear();
  const yearly = await getYearlyAggregate(username);
  const streak = computeStreaks(yearly.days);
  return { totalContributions: yearly.totalContributions, streak, firstYear };
}

export async function getTopContributedRepo(username: string): Promise<TopRepo | null> {
  const yearly = await getYearlyAggregate(username);
  let best: { repo: RepoSummary; commitCount: number } | null = null;
  for (const entry of yearly.repoCommits.values()) {
    if (!best || entry.commitCount > best.commitCount) best = entry;
  }
  return best ? { ...best.repo, commitCount: best.commitCount } : null;
}

interface RepoNode {
  stargazerCount: number;
  forkCount: number;
  primaryLanguage: { name: string; color: string | null } | null;
  languages: { edges: Array<{ size: number; node: { name: string; color: string | null } }> };
}

interface ReposResponse {
  user: {
    repositories: {
      totalCount: number;
      nodes: RepoNode[];
    };
    followers: { totalCount: number };
  } | null;
}

async function fetchOwnedRepos(username: string): Promise<{
  totalCount: number;
  followers: number;
  repos: RepoNode[];
}> {
  const data = await graphql<ReposResponse>(
    `
    query ($login: String!) {
      user(login: $login) {
        followers { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
          totalCount
          nodes {
            stargazerCount
            forkCount
            primaryLanguage { name color }
            languages(first: 5, orderBy: { field: SIZE, direction: DESC }) {
              edges { size node { name color } }
            }
          }
        }
      }
    }
    `,
    { login: username },
  );

  if (!data.user) throw new GitHubApiError('GitHub user not found', 404);

  return {
    totalCount: data.user.repositories.totalCount,
    followers: data.user.followers.totalCount,
    repos: data.user.repositories.nodes,
  };
}

export async function getRepoStats(username: string): Promise<RepoStats> {
  return cached(`repostats:${username}`, TTL.PROFILE, async () => {
    const { totalCount, followers, repos } = await fetchOwnedRepos(username);
    const totalStars = repos.reduce((sum, r) => sum + r.stargazerCount, 0);
    const totalForks = repos.reduce((sum, r) => sum + r.forkCount, 0);
    return { publicRepos: totalCount, totalStars, totalForks, followers };
  });
}

export async function getTopLanguages(
  username: string,
  limit = 6,
  hide: Set<string> = new Set(),
): Promise<LanguageStat[]> {
  const cacheKey = `languages:${username}:${limit}:${[...hide].sort().join(',')}`;
  return cached(cacheKey, TTL.PROFILE, async () => {
    const { repos } = await fetchOwnedRepos(username);
    const byLanguage = new Map<string, LanguageStat>();

    for (const repo of repos) {
      for (const edge of repo.languages.edges) {
        const key = edge.node.name;
        if (hide.has(key.toLowerCase())) continue;
        const existing = byLanguage.get(key);
        const color = edge.node.color ?? '#8ab4f8';
        if (existing) {
          existing.bytes += edge.size;
        } else {
          byLanguage.set(key, { name: key, color, bytes: edge.size });
        }
      }
    }

    return [...byLanguage.values()].sort((a, b) => b.bytes - a.bytes).slice(0, limit);
  });
}

interface UserCountsResponse {
  user: {
    pullRequests: { totalCount: number };
    mergedPullRequests: { totalCount: number };
    issues: { totalCount: number };
    repositoriesContributedTo: { totalCount: number };
  } | null;
}

async function fetchUserCounts(username: string) {
  return cached(`usercounts:${username}`, TTL.ALL_TIME_STATS, async () => {
    const data = await graphql<UserCountsResponse>(
      `
      query ($login: String!) {
        user(login: $login) {
          pullRequests { totalCount }
          mergedPullRequests: pullRequests(states: MERGED) { totalCount }
          issues { totalCount }
          repositoriesContributedTo(
            contributionTypes: [COMMIT, ISSUE, PULL_REQUEST, REPOSITORY]
            includeUserRepositories: true
          ) {
            totalCount
          }
        }
      }
      `,
      { login: username },
    );
    if (!data.user) throw new GitHubApiError('GitHub user not found', 404);
    return data.user;
  });
}

export async function getAchievementStats(username: string): Promise<AchievementStats> {
  const [yearly, repoStats, profile, counts] = await Promise.all([
    getYearlyAggregate(username),
    getRepoStats(username),
    getProfile(username),
    fetchUserCounts(username),
  ]);

  const streak = computeStreaks(yearly.days);

  return {
    commits: yearly.totalCommitContributions,
    contributions: yearly.totalContributions,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    repos: repoStats.publicRepos,
    stars: repoStats.totalStars,
    forks: repoStats.totalForks,
    followers: repoStats.followers,
    prsOpened: counts.pullRequests.totalCount,
    prsMerged: counts.mergedPullRequests.totalCount,
    reviews: yearly.totalPullRequestReviewContributions,
    repositoriesContributedTo: counts.repositoriesContributedTo.totalCount,
    accountCreatedAt: profile.createdAt,
  };
}

export async function safeGetUsername(url: URL): Promise<string> {
  const name = url.searchParams.get('ghname') ?? url.searchParams.get('username');
  if (!name || !/^[a-zA-Z0-9-]{1,39}$/.test(name)) {
    throw new GitHubApiError('Missing or invalid ?ghname= parameter');
  }
  return name;
}

export function parseHideList(url: URL): Set<string> {
  const raw = url.searchParams.get('hide');
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}
