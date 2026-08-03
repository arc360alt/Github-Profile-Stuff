import { PROJECT_WIDGETS, DEFAULT_STAR_GOAL, getProjectWidget, type ProjectWidgetDef } from '../projectWidgets';
import { escapeHtml, scaledWidth, shieldsBadgeUrl, SIZE_FIELD } from '../blockShared';
import { applyProjectPlaceholders } from './context';
import type { ProjectBlockType, ProjectContext, FieldSchema } from './types';

function buildProjectWidgetUrl(
  widget: ProjectWidgetDef,
  data: Record<string, string>,
  ctx: ProjectContext,
): { url: string; alt: string } {
  const url = new URL(widget.path, ctx.origin || 'https://your-domain.com');
  url.searchParams.set('repo', ctx.repo || 'owner/repo');
  url.searchParams.set('theme', data.theme || 'dark');
  if (data.accent) url.searchParams.set('accent', data.accent.replace(/^#/, ''));
  if (widget.needsGoal && data.goal) url.searchParams.set('goal', data.goal);
  return { url: url.toString(), alt: `${widget.title} for ${ctx.repo || 'owner/repo'}` };
}

function buildEmbedUrl(data: Record<string, string>, ctx: ProjectContext): { url: string; alt: string } {
  const widget = getProjectWidget(data.widget || PROJECT_WIDGETS[0].id);
  return buildProjectWidgetUrl(widget, data, ctx);
}

/** One dedicated, directly-addable block type per project widget (e.g. "Star History", "Latest Release"). */
function createProjectWidgetBlockType(widget: ProjectWidgetDef): ProjectBlockType {
  const fields: FieldSchema[] = [
    {
      key: 'theme',
      label: 'Theme',
      kind: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'accent', label: 'Accent color (optional)', kind: 'color' },
  ];
  if (widget.needsGoal) {
    fields.push({ key: 'goal', label: 'Star goal', kind: 'number', min: 1 });
  }
  fields.push(SIZE_FIELD);

  return {
    id: widget.id,
    label: widget.title,
    description: widget.description,
    fields,
    defaultData: () => ({
      theme: 'dark',
      accent: '',
      scale: '100',
      ...(widget.needsGoal ? { goal: String(DEFAULT_STAR_GOAL) } : {}),
    }),
    toMarkdown: (data, ctx) => {
      const { url, alt } = buildProjectWidgetUrl(widget, data, ctx);
      const width = scaledWidth(widget.width, data.scale);
      return `<img src="${url}" alt="${escapeHtml(alt)}" width="${width}" />`;
    },
    toHtml: (data, ctx) => {
      const { url, alt } = buildProjectWidgetUrl(widget, data, ctx);
      const width = scaledWidth(widget.width, data.scale);
      return `<img src="${url}" alt="${escapeHtml(alt)}" width="${width}" />`;
    },
  };
}

export const PROJECT_BLOCK_TYPES: ProjectBlockType[] = [
  {
    id: 'heading',
    label: 'Heading',
    description: 'A section title.',
    fields: [
      {
        key: 'level',
        label: 'Size',
        kind: 'select',
        options: [
          { value: '1', label: 'Large (H1)' },
          { value: '2', label: 'Medium (H2)' },
          { value: '3', label: 'Small (H3)' },
        ],
      },
      { key: 'text', label: 'Text', kind: 'text', placeholder: '{{name}}' },
    ],
    defaultData: () => ({ level: '2', text: 'Section title' }),
    toMarkdown: (data, ctx) => `${'#'.repeat(Number(data.level) || 2)} ${applyProjectPlaceholders(data.text, ctx)}`,
    toHtml: (data, ctx) => {
      const level = Number(data.level) || 2;
      return `<h${level}>${escapeHtml(applyProjectPlaceholders(data.text, ctx))}</h${level}>`;
    },
  },
  {
    id: 'paragraph',
    label: 'Paragraph',
    description: 'A block of body text.',
    fields: [{ key: 'text', label: 'Text', kind: 'textarea', placeholder: '{{description}}' }],
    defaultData: () => ({ text: '{{description}}' }),
    toMarkdown: (data, ctx) => applyProjectPlaceholders(data.text, ctx),
    toHtml: (data, ctx) =>
      `<p>${escapeHtml(applyProjectPlaceholders(data.text, ctx)).replaceAll('\n', '<br/>')}</p>`,
  },
  {
    id: 'embed',
    label: 'Widget Embed (any)',
    description: 'Pick any of this site\'s project widgets from one dropdown. Each widget also has its own dedicated block below.',
    fields: [
      {
        key: 'widget',
        label: 'Widget',
        kind: 'select',
        options: PROJECT_WIDGETS.map((w) => ({ value: w.id, label: w.title })),
      },
      {
        key: 'theme',
        label: 'Theme',
        kind: 'select',
        options: [
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' },
        ],
      },
      { key: 'accent', label: 'Accent color (optional)', kind: 'color' },
      {
        key: 'goal',
        label: 'Star goal',
        kind: 'number',
        min: 1,
        showIf: (data) => getProjectWidget(data.widget || PROJECT_WIDGETS[0].id).needsGoal === true,
      },
      SIZE_FIELD,
    ],
    defaultData: () => ({
      widget: PROJECT_WIDGETS[0].id,
      theme: 'dark',
      accent: '',
      goal: String(DEFAULT_STAR_GOAL),
      scale: '100',
    }),
    toMarkdown: (data, ctx) => {
      const widget = getProjectWidget(data.widget || PROJECT_WIDGETS[0].id);
      const { url, alt } = buildEmbedUrl(data, ctx);
      const width = scaledWidth(widget.width, data.scale);
      return `<img src="${url}" alt="${escapeHtml(alt)}" width="${width}" />`;
    },
    toHtml: (data, ctx) => {
      const widget = getProjectWidget(data.widget || PROJECT_WIDGETS[0].id);
      const { url, alt } = buildEmbedUrl(data, ctx);
      const width = scaledWidth(widget.width, data.scale);
      return `<img src="${url}" alt="${escapeHtml(alt)}" width="${width}" />`;
    },
  },
  ...PROJECT_WIDGETS.map(createProjectWidgetBlockType),
  {
    id: 'image',
    label: 'Image Box',
    description: 'A banner, screenshot, or any other image, optionally linked.',
    fields: [
      { key: 'url', label: 'Image URL', kind: 'url', placeholder: 'https://...' },
      { key: 'alt', label: 'Alt text', kind: 'text' },
      { key: 'link', label: 'Link URL (optional)', kind: 'url' },
      { key: 'width', label: 'Width (optional, e.g. 300 or 100%)', kind: 'text' },
    ],
    defaultData: () => ({ url: '', alt: 'Image', link: '', width: '' }),
    toMarkdown: (data) => {
      const img = data.width
        ? `<img src="${data.url}" alt="${escapeHtml(data.alt)}" width="${data.width}" />`
        : `![${data.alt}](${data.url})`;
      return data.link ? `[${img}](${data.link})` : img;
    },
    toHtml: (data) => {
      const img = `<img src="${data.url}" alt="${escapeHtml(data.alt)}" ${data.width ? `width="${data.width}"` : 'style="max-width:100%"'} />`;
      return data.link ? `<a href="${data.link}">${img}</a>` : img;
    },
  },
  {
    id: 'badge',
    label: 'Badge',
    description: 'A shields.io-style badge, e.g. for license or build status.',
    inline: true,
    fields: [
      { key: 'label', label: 'Label', kind: 'text', placeholder: 'license' },
      { key: 'message', label: 'Message', kind: 'text', placeholder: 'MIT' },
      { key: 'color', label: 'Color', kind: 'text', placeholder: 'blue or 61DAFB' },
      {
        key: 'style',
        label: 'Style',
        kind: 'select',
        options: [
          { value: 'flat', label: 'Flat' },
          { value: 'flat-square', label: 'Flat Square' },
          { value: 'for-the-badge', label: 'For The Badge' },
          { value: 'plastic', label: 'Plastic' },
        ],
      },
    ],
    defaultData: () => ({ label: 'license', message: 'MIT', color: 'blue', style: 'flat' }),
    toMarkdown: (data) => {
      const url = shieldsBadgeUrl(data.label, data.message, data.color, data.style);
      return `![${data.label}](${url})`;
    },
    toHtml: (data) => {
      const url = shieldsBadgeUrl(data.label, data.message, data.color, data.style);
      return `<img src="${url}" alt="${escapeHtml(data.label)}" />`;
    },
  },
  {
    id: 'list',
    label: 'List',
    description: 'A bulleted or numbered list, one item per line — e.g. Features.',
    fields: [
      {
        key: 'ordered',
        label: 'Style',
        kind: 'select',
        options: [
          { value: 'no', label: 'Bulleted' },
          { value: 'yes', label: 'Numbered' },
        ],
      },
      { key: 'items', label: 'Items (one per line)', kind: 'textarea', placeholder: 'Fast\nSimple\nOpen source' },
    ],
    defaultData: () => ({ ordered: 'no', items: 'Feature one\nFeature two\nFeature three' }),
    toMarkdown: (data, ctx) => {
      const lines = data.items.split('\n').map((l) => l.trim()).filter(Boolean);
      const ordered = data.ordered === 'yes';
      return lines.map((line, i) => (ordered ? `${i + 1}. ` : '- ') + applyProjectPlaceholders(line, ctx)).join('\n');
    },
    toHtml: (data, ctx) => {
      const lines = data.items.split('\n').map((l) => l.trim()).filter(Boolean);
      const tag = data.ordered === 'yes' ? 'ol' : 'ul';
      const items = lines.map((line) => `<li>${escapeHtml(applyProjectPlaceholders(line, ctx))}</li>`).join('');
      return `<${tag}>${items}</${tag}>`;
    },
  },
  {
    id: 'code',
    label: 'Code Block',
    description: 'A fenced code snippet — e.g. installation instructions.',
    fields: [
      { key: 'language', label: 'Language', kind: 'text', placeholder: 'bash' },
      { key: 'code', label: 'Code', kind: 'textarea', placeholder: 'npm install my-project' },
    ],
    defaultData: () => ({ language: 'bash', code: 'npm install {{name}}' }),
    toMarkdown: (data, ctx) => `\`\`\`${data.language}\n${applyProjectPlaceholders(data.code, ctx)}\n\`\`\``,
    toHtml: (data, ctx) => `<pre><code>${escapeHtml(applyProjectPlaceholders(data.code, ctx))}</code></pre>`,
  },
  {
    id: 'divider',
    label: 'Divider',
    description: 'A horizontal rule.',
    fields: [],
    defaultData: () => ({}),
    toMarkdown: () => '---',
    toHtml: () => '<hr/>',
  },
  {
    id: 'raw',
    label: 'Raw Markdown',
    description: 'Escape hatch — write any Markdown directly.',
    fields: [{ key: 'markdown', label: 'Markdown', kind: 'textarea', placeholder: 'Anything goes here.' }],
    defaultData: () => ({ markdown: '' }),
    toMarkdown: (data, ctx) => applyProjectPlaceholders(data.markdown, ctx),
    toHtml: (data, ctx) =>
      `<pre class="raw-preview">${escapeHtml(applyProjectPlaceholders(data.markdown, ctx))}</pre>`,
  },
];

export function getProjectBlockType(id: string): ProjectBlockType {
  const type = PROJECT_BLOCK_TYPES.find((t) => t.id === id);
  if (!type) throw new Error(`Unknown project block type: ${id}`);
  return type;
}
