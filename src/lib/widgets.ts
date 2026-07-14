export interface WidgetDef {
  id: string;
  title: string;
  description: string;
  path: string;
  width: number;
  height: number;
  supportsDays?: boolean;
  supportsHide?: boolean;
  /** True for widgets that aren't personalized by GitHub username — e.g. a manually-picked tech stack. */
  noGhname?: boolean;
  /** True for widgets whose preview is a row of several separate images rather than one, e.g. Social Links. */
  multiImage?: boolean;
  /** Which picker modal the homepage's "Configure" button should open for this widget, if any. */
  configType?: 'icons' | 'socials';
}

export const DEFAULT_TECHSTACK_ICONS = 'javascript,typescript,react,nodejs,python,docker,git,figma';

/** Canonical list of every embeddable widget — shared by the homepage grid and the README Creator's embed block. */
export const WIDGETS: WidgetDef[] = [
  {
    id: 'commitgraph',
    title: 'Commit Graph',
    description: 'A line chart of daily contributions over the last 30 days.',
    path: '/commitgraph',
    width: 860,
    height: 300,
    supportsDays: true,
  },
  {
    id: 'streakcard',
    title: 'Streak Card',
    description: 'Current streak, contributions this period, and all-time total.',
    path: '/streakcard',
    width: 500,
    height: 210,
  },
  {
    id: 'langcard',
    title: 'Top Languages',
    description: 'A breakdown of your most-used languages across owned repos.',
    path: '/langcard',
    width: 420,
    height: 260,
    supportsHide: true,
  },
  {
    id: 'repocard',
    title: 'Repository Stats',
    description: 'Public repos, total stars, forks, and followers at a glance.',
    path: '/repocard',
    width: 460,
    height: 170,
  },
  {
    id: 'badgecard',
    title: 'Achievements',
    description: '10 categories of earnable badges based on your commits, PRs, stars, and more.',
    path: '/badgecard',
    width: 780,
    height: 390,
  },
  {
    id: 'toprepocard',
    title: 'Top Contributed Repo',
    description: 'The repository you have committed to the most, with its stats.',
    path: '/toprepocard',
    width: 480,
    height: 230,
  },
  {
    id: 'techstack',
    title: 'Tech Stack',
    description: 'A row of icons for the languages, frameworks, and tools you pick — not derived from GitHub data.',
    path: '/techstack',
    width: 330,
    height: 48,
    noGhname: true,
    configType: 'icons',
  },
  {
    id: 'socials',
    title: 'Social Links',
    description: 'Clickable badges linking to your social profiles — pick which platforms to show and add your handles.',
    path: '',
    width: 460,
    height: 32,
    noGhname: true,
    multiImage: true,
    configType: 'socials',
  },
];

export function getWidget(id: string): WidgetDef {
  const widget = WIDGETS.find((w) => w.id === id);
  if (!widget) throw new Error(`Unknown widget id: ${id}`);
  return widget;
}
