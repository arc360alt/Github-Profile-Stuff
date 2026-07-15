export interface ProjectWidgetDef {
  id: string;
  title: string;
  description: string;
  path: string;
  width: number;
  height: number;
  /** True if this widget needs a `goal` query param (Star Goal). */
  needsGoal?: boolean;
}

export const DEFAULT_STAR_GOAL = 1000;

/** Canonical list of every project (repo-scoped) widget — shared by the homepage grid and the Project README Creator. */
export const PROJECT_WIDGETS: ProjectWidgetDef[] = [
  {
    id: 'project-stats',
    title: 'Repo Stats',
    description: 'Stars, forks, open issues, and watchers for a single repository.',
    path: '/project-stats',
    width: 460,
    height: 190,
  },
  {
    id: 'project-star-history',
    title: 'Star History',
    description: "A line chart of the repo's star count over its entire history.",
    path: '/project-star-history',
    width: 860,
    height: 300,
  },
  {
    id: 'project-star-goal',
    title: 'Star Goal',
    description: 'A progress bar toward a star count goal you set.',
    path: '/project-star-goal',
    width: 500,
    height: 170,
    needsGoal: true,
  },
  {
    id: 'project-contributors',
    title: 'Contributors',
    description: 'Top contributors ranked by number of commits.',
    path: '/project-contributors',
    width: 420,
    height: 260,
  },
  {
    id: 'project-activity',
    title: 'Commit Activity',
    description: 'Weekly commit counts over the past year.',
    path: '/project-activity',
    width: 860,
    height: 280,
  },
  {
    id: 'project-release',
    title: 'Latest Release',
    description: 'The most recent release version, date, and download count.',
    path: '/project-release',
    width: 460,
    height: 170,
  },
];

export function getProjectWidget(id: string): ProjectWidgetDef {
  const widget = PROJECT_WIDGETS.find((w) => w.id === id);
  if (!widget) throw new Error(`Unknown project widget id: ${id}`);
  return widget;
}
