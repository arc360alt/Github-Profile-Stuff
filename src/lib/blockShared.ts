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
