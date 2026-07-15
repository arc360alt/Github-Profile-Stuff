import { getProjectBlockType } from './blocks';
import type { ProjectTemplate } from './types';

function block(typeId: string, overrides: Record<string, string> = {}) {
  return { typeId, data: { ...getProjectBlockType(typeId).defaultData(), ...overrides } };
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'blank',
    name: 'Blank Canvas',
    description: 'Start from nothing and add blocks yourself.',
    build: () => [],
  },
  {
    id: 'standard-readme',
    name: 'Standard Project README',
    description: 'Title, badges, description, star history, stats, and contributors.',
    build: () => [
      block('heading', { level: '1', text: '{{name}}' }),
      block('badge', { label: 'license', message: 'MIT', color: 'blue', style: 'flat' }),
      block('badge', { label: 'build', message: 'passing', color: 'brightgreen', style: 'flat' }),
      block('paragraph', { text: '{{description}}' }),
      block('heading', { level: '3', text: 'Installation' }),
      block('code', { language: 'bash', code: 'npm install {{name}}' }),
      block('divider'),
      block('project-star-history'),
      block('project-stats'),
      block('project-contributors'),
    ],
  },
  {
    id: 'open-source-essentials',
    name: 'Open Source Essentials',
    description: 'Badges, a star goal, and a contributors list.',
    build: () => [
      block('heading', { level: '1', text: '{{name}}' }),
      block('paragraph', { text: '{{description}}' }),
      block('badge', { label: 'license', message: 'MIT', color: 'blue', style: 'for-the-badge' }),
      block('badge', { label: 'PRs', message: 'welcome', color: 'brightgreen', style: 'for-the-badge' }),
      block('project-star-goal'),
      block('heading', { level: '3', text: 'Contributors' }),
      block('project-contributors'),
    ],
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Just a title and repo stats — nothing else.',
    build: () => [block('heading', { level: '2', text: '{{name}}' }), block('project-stats')],
  },
];

export function getProjectTemplate(id: string): ProjectTemplate {
  const template = PROJECT_TEMPLATES.find((t) => t.id === id);
  if (!template) throw new Error(`Unknown project template: ${id}`);
  return template;
}
