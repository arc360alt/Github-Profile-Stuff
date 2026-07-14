import { getBlockType } from './blocks';
import type { Template } from './types';

function block(typeId: string, overrides: Record<string, string> = {}) {
  return { typeId, data: { ...getBlockType(typeId).defaultData(), ...overrides } };
}

export const TEMPLATES: Template[] = [
  {
    id: 'blank',
    name: 'Blank Canvas',
    description: 'Start from nothing and add blocks yourself.',
    build: () => [],
  },
  {
    id: 'simple-profile',
    name: 'Simple Profile',
    description: 'A friendly intro plus your core GitHub stats.',
    build: () => [
      block('heading', { level: '1', text: "Hi, I'm {{name}} 👋" }),
      block('paragraph', { text: '{{bio}}' }),
      block('heading', { level: '2', text: 'GitHub Stats' }),
      block('embed', { widget: 'commitgraph', theme: 'dark' }),
      block('embed', { widget: 'streakcard', theme: 'dark' }),
      block('embed', { widget: 'langcard', theme: 'dark' }),
    ],
  },
  {
    id: 'full-dashboard',
    name: 'Full Stats Dashboard',
    description: 'Every widget: achievements, repo stats, top repo, and activity.',
    build: () => [
      block('heading', { level: '1', text: "{{name}}'s Dashboard" }),
      block('paragraph', { text: '{{bio}}' }),
      block('embed', { widget: 'badgecard', theme: 'dark' }),
      block('embed', { widget: 'repocard', theme: 'dark' }),
      block('embed', { widget: 'toprepocard', theme: 'dark' }),
      block('embed', { widget: 'commitgraph', theme: 'dark' }),
    ],
  },
  {
    id: 'developer-card',
    name: 'Developer Card',
    description: 'Tech-stack icons, socials, and a streak card.',
    build: () => [
      block('heading', { level: '1', text: "{{name}}" }),
      block('paragraph', { text: '{{bio}}' }),
      block('heading', { level: '3', text: 'Tech Stack' }),
      block('techstack'),
      block('heading', { level: '3', text: 'Connect with me' }),
      block('socials'),
      block('divider'),
      block('embed', { widget: 'streakcard', theme: 'dark' }),
      block('embed', { widget: 'langcard', theme: 'dark' }),
    ],
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Just a name and one stat card — nothing else.',
    build: () => [block('heading', { level: '2', text: '{{name}}' }), block('embed', { widget: 'streakcard' })],
  },
];

export function getTemplate(id: string): Template {
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) throw new Error(`Unknown template: ${id}`);
  return template;
}
