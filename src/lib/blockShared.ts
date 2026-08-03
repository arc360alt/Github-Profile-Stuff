import type { FieldSchema } from './readme/types';

/** Domain-agnostic helpers shared by both the Profile and Project README Creator block registries. */

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function shieldsBadgeUrl(label: string, message: string, color: string, style: string): string {
  const encode = (s: string) => s.trim().replace(/-/g, '--').replace(/\s+/g, '_');
  return `https://img.shields.io/badge/${encode(label)}-${encode(message)}-${encode(color)}?style=${style}`;
}

/** A reusable "Size" range field, added to every widget-embed block so users can scale it in a README. */
export const SIZE_FIELD: FieldSchema = {
  key: 'scale',
  label: 'Size',
  kind: 'range',
  min: 40,
  max: 160,
  step: 10,
};

/** Scales a widget's natural pixel width by a `scale` field's percentage (defaults to 100%). */
export function scaledWidth(naturalWidth: number, scaleRaw: string | undefined): number {
  const pct = Number(scaleRaw) || 100;
  return Math.max(60, Math.round(naturalWidth * (pct / 100)));
}

/**
 * Joins each block's Markdown into the final document. Consecutive `inline`
 * blocks (e.g. several Badge blocks placed back to back) are joined with a
 * single space so they land in one paragraph and render side by side;
 * everything else gets a blank line between it and its neighbors, same as
 * before. Blocks with no output yet (e.g. an unconfigured Tech Stack block)
 * are skipped instead of leaving a stray blank paragraph.
 */
export function joinMarkdownBlocks(parts: Array<{ markdown: string; inline?: boolean }>): string {
  const paragraphs: string[] = [];
  let currentGroup: string[] = [];
  let groupIsInline = false;

  for (const part of parts) {
    if (!part.markdown) continue;
    if (part.inline && groupIsInline) {
      currentGroup.push(part.markdown);
      continue;
    }
    if (currentGroup.length) paragraphs.push(currentGroup.join(' '));
    currentGroup = [part.markdown];
    groupIsInline = Boolean(part.inline);
  }
  if (currentGroup.length) paragraphs.push(currentGroup.join(' '));

  return paragraphs.join('\n\n');
}
