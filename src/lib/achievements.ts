import type { AchievementStats } from './github';
import type { IconKey } from './svg/icons';

export type BadgeTierName = 'Bronze' | 'Silver' | 'Gold';

export interface BadgeTier {
  name: BadgeTierName;
  threshold: number;
}

export interface BadgeCategory {
  id: string;
  label: string;
  icon: IconKey;
  unit?: string;
  tiers: BadgeTier[];
  metric: (stats: AchievementStats) => number;
}

export const TIER_COLORS: Record<BadgeTierName, string> = {
  Bronze: '#c98553',
  Silver: '#b8c0cf',
  Gold: '#eda100',
};

const TIERS = (bronze: number, silver: number, gold: number): BadgeTier[] => [
  { name: 'Bronze', threshold: bronze },
  { name: 'Silver', threshold: silver },
  { name: 'Gold', threshold: gold },
];

export const BADGE_CATEGORIES: BadgeCategory[] = [
  {
    id: 'commits',
    label: 'Commits',
    icon: 'commit',
    tiers: TIERS(50, 500, 5000),
    metric: (s) => s.commits,
  },
  {
    id: 'contributions',
    label: 'Contributions',
    icon: 'bolt',
    tiers: TIERS(100, 1000, 10000),
    metric: (s) => s.contributions,
  },
  {
    id: 'streak',
    label: 'Streak',
    icon: 'flame',
    unit: 'days',
    tiers: TIERS(7, 30, 100),
    metric: (s) => s.currentStreak,
  },
  {
    id: 'repos',
    label: 'Repositories',
    icon: 'repo',
    tiers: TIERS(5, 25, 100),
    metric: (s) => s.repos,
  },
  {
    id: 'stars',
    label: 'Stars Earned',
    icon: 'star',
    tiers: TIERS(10, 100, 1000),
    metric: (s) => s.stars,
  },
  {
    id: 'forks',
    label: 'Forks Earned',
    icon: 'fork',
    tiers: TIERS(5, 50, 500),
    metric: (s) => s.forks,
  },
  {
    id: 'prsOpened',
    label: 'Pull Requests',
    icon: 'pullRequest',
    tiers: TIERS(5, 25, 100),
    metric: (s) => s.prsOpened,
  },
  {
    id: 'prsMerged',
    label: 'Merged PRs',
    icon: 'merge',
    tiers: TIERS(5, 25, 100),
    metric: (s) => s.prsMerged,
  },
  {
    id: 'reviews',
    label: 'Code Reviews',
    icon: 'eye',
    tiers: TIERS(5, 25, 100),
    metric: (s) => s.reviews,
  },
  {
    id: 'followers',
    label: 'Followers',
    icon: 'people',
    tiers: TIERS(10, 100, 1000),
    metric: (s) => s.followers,
  },
];

export interface BadgeResult {
  category: BadgeCategory;
  value: number;
  tier: BadgeTier | null;
  nextTier: BadgeTier | null;
}

export function evaluateBadges(stats: AchievementStats): BadgeResult[] {
  return BADGE_CATEGORIES.map((category) => {
    const value = category.metric(stats);
    let tier: BadgeTier | null = null;
    for (const t of category.tiers) {
      if (value >= t.threshold) tier = t;
    }
    const achievedIndex = tier ? category.tiers.indexOf(tier) : -1;
    const nextTier = achievedIndex + 1 < category.tiers.length ? category.tiers[achievedIndex + 1] : null;
    return { category, value, tier, nextTier };
  });
}
