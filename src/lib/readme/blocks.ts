import { DEFAULT_TECHSTACK_ICONS, WIDGETS, getWidget, type WidgetDef } from '../widgets';
import { applyPlaceholders, escapeHtml } from './context';
import { skillIconGridWidth, skillIconImageUrl } from './skillIcons';
import { decodeSocialEntries, getSocialPlatform, resolveSocialUrl, socialBadgeUrl } from './socials';
import type { BlockType, FieldSchema, RenderContext } from './types';

const SIZE_FIELD: FieldSchema = {
  key: 'scale',
  label: 'Size',
  kind: 'range',
  min: 40,
  max: 160,
  step: 10,
};

/** Scales a widget's natural pixel width by a `scale` field's percentage (defaults to 100%). */
function scaledWidth(naturalWidth: number, scaleRaw: string | undefined): number {
  const pct = Number(scaleRaw) || 100;
  return Math.max(60, Math.round(naturalWidth * (pct / 100)));
}

function shieldsBadgeUrl(label: string, message: string, color: string, style: string): string {
  const encode = (s: string) => s.trim().replace(/-/g, '--').replace(/\s+/g, '_');
  return `https://img.shields.io/badge/${encode(label)}-${encode(message)}-${encode(color)}?style=${style}`;
}

// Tech Stack and Social Links have their own dedicated block types (with proper
// pickers) below, so they're excluded from the generic embed dropdown — the
// generic embed assumes a single ghname-driven image, which neither provides.
const EMBEDDABLE_WIDGETS = WIDGETS.filter((w) => !w.configType);

function buildWidgetUrl(widget: WidgetDef, data: Record<string, string>, ctx: RenderContext): { url: string; alt: string } {
  const url = new URL(widget.path, ctx.origin || 'https://your-domain.com');
  url.searchParams.set('ghname', ctx.username || 'your-username');
  url.searchParams.set('theme', data.theme || 'dark');
  if (data.accent) url.searchParams.set('accent', data.accent.replace(/^#/, ''));
  if (widget.supportsHide && data.hide) url.searchParams.set('hide', data.hide);
  if (widget.supportsDays && data.days) url.searchParams.set('days', data.days);
  return { url: url.toString(), alt: `${widget.title} for ${ctx.username || 'your-username'}` };
}

function buildEmbedUrl(data: Record<string, string>, ctx: RenderContext): { url: string; alt: string } {
  const widget = getWidget(data.widget || EMBEDDABLE_WIDGETS[0].id);
  return buildWidgetUrl(widget, data, ctx);
}

/** One dedicated, directly-addable block type per GitHub-data widget (e.g. "Achievements", "Streak Card"). */
function createWidgetBlockType(widget: WidgetDef): BlockType {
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
  if (widget.supportsHide) {
    fields.push({ key: 'hide', label: 'Hide languages (comma-separated)', kind: 'text', placeholder: 'e.g. HTML, CSS' });
  }
  if (widget.supportsDays) {
    fields.push({ key: 'days', label: 'Days', kind: 'number', min: 7, max: 90 });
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
      ...(widget.supportsHide ? { hide: '' } : {}),
      ...(widget.supportsDays ? { days: '' } : {}),
    }),
    toMarkdown: (data, ctx) => {
      const { url, alt } = buildWidgetUrl(widget, data, ctx);
      const width = scaledWidth(widget.width, data.scale);
      return `<img src="${url}" alt="${escapeHtml(alt)}" width="${width}" />`;
    },
    toHtml: (data, ctx) => {
      const { url, alt } = buildWidgetUrl(widget, data, ctx);
      const width = scaledWidth(widget.width, data.scale);
      return `<img src="${url}" alt="${escapeHtml(alt)}" width="${width}" />`;
    },
  };
}

export const BLOCK_TYPES: BlockType[] = [
  {
    id: 'heading',
    label: 'Heading',
    description: 'A section title.',
    fields: [
      { key: 'level', label: 'Size', kind: 'select', options: [
        { value: '1', label: 'Large (H1)' },
        { value: '2', label: 'Medium (H2)' },
        { value: '3', label: 'Small (H3)' },
      ] },
      { key: 'text', label: 'Text', kind: 'text', placeholder: "Hi, I'm {{name}} 👋" },
    ],
    defaultData: () => ({ level: '2', text: 'Section title' }),
    toMarkdown: (data, ctx) => `${'#'.repeat(Number(data.level) || 2)} ${applyPlaceholders(data.text, ctx)}`,
    toHtml: (data, ctx) => {
      const level = Number(data.level) || 2;
      return `<h${level}>${escapeHtml(applyPlaceholders(data.text, ctx))}</h${level}>`;
    },
  },
  {
    id: 'paragraph',
    label: 'Paragraph',
    description: 'A block of body text.',
    fields: [{ key: 'text', label: 'Text', kind: 'textarea', placeholder: '{{bio}}' }],
    defaultData: () => ({ text: 'Write a bit about yourself here.' }),
    toMarkdown: (data, ctx) => applyPlaceholders(data.text, ctx),
    toHtml: (data, ctx) =>
      `<p>${escapeHtml(applyPlaceholders(data.text, ctx)).replaceAll('\n', '<br/>')}</p>`,
  },
  {
    id: 'embed',
    label: 'Widget Embed (any)',
    description: 'Pick any of this site\'s GitHub widgets from one dropdown — handy if you want to swap between them without adding a new block. Each widget also has its own dedicated block below.',
    fields: [
      {
        key: 'widget',
        label: 'Widget',
        kind: 'select',
        options: EMBEDDABLE_WIDGETS.map((w) => ({ value: w.id, label: w.title })),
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
        key: 'hide',
        label: 'Hide languages (comma-separated)',
        kind: 'text',
        placeholder: 'e.g. HTML, CSS',
        showIf: (data) => getWidget(data.widget || EMBEDDABLE_WIDGETS[0].id).supportsHide === true,
      },
      {
        key: 'days',
        label: 'Days',
        kind: 'number',
        min: 7,
        max: 90,
        showIf: (data) => getWidget(data.widget || EMBEDDABLE_WIDGETS[0].id).supportsDays === true,
      },
      SIZE_FIELD,
    ],
    defaultData: () => ({ widget: 'commitgraph', theme: 'dark', accent: '', hide: '', days: '', scale: '100' }),
    toMarkdown: (data, ctx) => {
      const widget = getWidget(data.widget || EMBEDDABLE_WIDGETS[0].id);
      const { url, alt } = buildEmbedUrl(data, ctx);
      const width = scaledWidth(widget.width, data.scale);
      return `<img src="${url}" alt="${escapeHtml(alt)}" width="${width}" />`;
    },
    toHtml: (data, ctx) => {
      const widget = getWidget(data.widget || EMBEDDABLE_WIDGETS[0].id);
      const { url, alt } = buildEmbedUrl(data, ctx);
      const width = scaledWidth(widget.width, data.scale);
      return `<img src="${url}" alt="${escapeHtml(alt)}" width="${width}" />`;
    },
  },
  ...EMBEDDABLE_WIDGETS.map(createWidgetBlockType),
  {
    id: 'techstack',
    label: 'Tech Stack Icons',
    description: 'Pick from 200+ language, framework, and tool icons to show what you use.',
    fields: [
      { key: 'icons', label: 'Icons', kind: 'icon-picker' },
      {
        key: 'theme',
        label: 'Theme',
        kind: 'select',
        options: [
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' },
        ],
      },
      { key: 'perline', label: 'Icons per row', kind: 'number', min: 1, max: 20 },
      SIZE_FIELD,
    ],
    defaultData: () => ({ icons: DEFAULT_TECHSTACK_ICONS, theme: 'dark', perline: '8', scale: '100' }),
    toMarkdown: (data, ctx) => {
      const names = data.icons.split(',').map((s) => s.trim()).filter(Boolean);
      if (names.length === 0) return '';
      const perline = Number(data.perline) || 8;
      const url = new URL('/techstack', ctx.origin || 'https://your-domain.com');
      url.searchParams.set('icons', names.join(','));
      url.searchParams.set('theme', data.theme || 'dark');
      url.searchParams.set('perline', String(perline));
      const width = scaledWidth(skillIconGridWidth(names.length, perline), data.scale);
      return `<img src="${url.toString()}" alt="Tech Stack" width="${width}" />`;
    },
    toHtml: (data) => {
      const names = data.icons.split(',').map((s) => s.trim()).filter(Boolean);
      if (names.length === 0) return '<p class="muted">No icons selected yet.</p>';
      const perline = Number(data.perline) || 8;
      const url = skillIconImageUrl(names, data.theme || 'dark', perline);
      const width = scaledWidth(skillIconGridWidth(names.length, perline), data.scale);
      return `<img src="${url}" alt="Tech Stack" width="${width}" />`;
    },
  },
  {
    id: 'socials',
    label: 'Social Links',
    description: 'Clickable badges linking to your social profiles, each with its brand icon.',
    fields: [
      { key: 'entries', label: 'Socials', kind: 'social-picker' },
      {
        key: 'style',
        label: 'Style',
        kind: 'select',
        options: [
          { value: 'for-the-badge', label: 'For The Badge' },
          { value: 'flat', label: 'Flat' },
          { value: 'flat-square', label: 'Flat Square' },
          { value: 'plastic', label: 'Plastic' },
        ],
      },
    ],
    defaultData: () => ({ entries: '', style: 'for-the-badge' }),
    toMarkdown: (data) => {
      const entries = decodeSocialEntries(data.entries ?? '');
      const links = entries
        .map(({ platformId, value }) => {
          const platform = getSocialPlatform(platformId);
          if (!platform) return '';
          const url = resolveSocialUrl(platform, value);
          if (!url) return '';
          const badge = socialBadgeUrl(platform, data.style || 'for-the-badge');
          return `[![${platform.label}](${badge})](${url})`;
        })
        .filter(Boolean);
      return links.join(' ');
    },
    toHtml: (data) => {
      const entries = decodeSocialEntries(data.entries ?? '');
      const links = entries
        .map(({ platformId, value }) => {
          const platform = getSocialPlatform(platformId);
          if (!platform) return '';
          const url = resolveSocialUrl(platform, value);
          if (!url) return '';
          const badge = socialBadgeUrl(platform, data.style || 'for-the-badge');
          return `<a href="${url}"><img src="${badge}" alt="${escapeHtml(platform.label)}" /></a>`;
        })
        .filter(Boolean);
      return links.length ? links.join(' ') : '<p class="muted">No socials added yet.</p>';
    },
  },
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
    description: 'A shields.io-style badge, e.g. for a tech stack or status.',
    fields: [
      { key: 'label', label: 'Label', kind: 'text', placeholder: 'React' },
      { key: 'message', label: 'Message', kind: 'text', placeholder: '18' },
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
    defaultData: () => ({ label: 'React', message: '18', color: '61DAFB', style: 'flat' }),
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
    description: 'A bulleted or numbered list, one item per line.',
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
      { key: 'items', label: 'Items (one per line)', kind: 'textarea', placeholder: 'Item one\nItem two' },
    ],
    defaultData: () => ({ ordered: 'no', items: 'Item one\nItem two\nItem three' }),
    toMarkdown: (data, ctx) => {
      const lines = data.items.split('\n').map((l) => l.trim()).filter(Boolean);
      const ordered = data.ordered === 'yes';
      return lines.map((line, i) => (ordered ? `${i + 1}. ` : '- ') + applyPlaceholders(line, ctx)).join('\n');
    },
    toHtml: (data, ctx) => {
      const lines = data.items.split('\n').map((l) => l.trim()).filter(Boolean);
      const tag = data.ordered === 'yes' ? 'ol' : 'ul';
      const items = lines.map((line) => `<li>${escapeHtml(applyPlaceholders(line, ctx))}</li>`).join('');
      return `<${tag}>${items}</${tag}>`;
    },
  },
  {
    id: 'code',
    label: 'Code Block',
    description: 'A fenced code snippet.',
    fields: [
      { key: 'language', label: 'Language', kind: 'text', placeholder: 'bash' },
      { key: 'code', label: 'Code', kind: 'textarea', placeholder: 'npm install' },
    ],
    defaultData: () => ({ language: 'bash', code: 'npm install' }),
    toMarkdown: (data) => `\`\`\`${data.language}\n${data.code}\n\`\`\``,
    toHtml: (data) => `<pre><code>${escapeHtml(data.code)}</code></pre>`,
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
    toMarkdown: (data, ctx) => applyPlaceholders(data.markdown, ctx),
    toHtml: (data, ctx) =>
      `<pre class="raw-preview">${escapeHtml(applyPlaceholders(data.markdown, ctx))}</pre>`,
  },
];

export function getBlockType(id: string): BlockType {
  const type = BLOCK_TYPES.find((t) => t.id === id);
  if (!type) throw new Error(`Unknown block type: ${id}`);
  return type;
}
