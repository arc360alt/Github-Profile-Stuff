import type { Theme } from '../theme';
import { iconGlyph, type IconKey } from './icons';

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const FONT_STACK = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export function svgDocument(width: number, height: number, body: string): string {
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" overflow="hidden" xmlns="http://www.w3.org/2000/svg" font-family="${FONT_STACK}" role="img">${body}</svg>`;
}

/**
 * Root <svg> elements default to overflow:visible in most browsers (the UA
 * stylesheet only forces overflow:hidden on non-root svg/symbol/etc.), so
 * when these documents are embedded via <img>, text that runs past the
 * canvas would otherwise bleed past the image's own box instead of clipping.
 * `svgDocument` sets overflow="hidden" to guard against that; this helper
 * also breaks long messages onto multiple lines so it rarely needs to.
 */
export function wrapText(message: string, maxCharsPerLine: number, maxLines = 3): string[] {
  const words = message.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  let consumed = 0;

  for (const word of words) {
    if (lines.length === maxLines) break;
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
    consumed += 1;
  }
  if (lines.length < maxLines && current) lines.push(current);

  if (consumed < words.length) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = `${last.slice(0, Math.max(0, maxCharsPerLine - 1))}…`;
  }

  return lines;
}

export function cardBackground(width: number, height: number, theme: Theme, radius = 14): string {
  return `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />`;
}

/**
 * Builds a smooth cubic-bezier path through the given points using a
 * Catmull-Rom-to-Bezier conversion, so lines read as curved rather than
 * jagged straight segments between days.
 */
export function smoothLinePath(points: Array<[number, number]>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;

  let d = `M ${points[0][0]} ${points[0][1]}`;
  const tension = 6;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;

    const cp1x = p1[0] + (p2[0] - p0[0]) / tension;
    const cp1y = p1[1] + (p2[1] - p0[1]) / tension;
    const cp2x = p2[0] - (p3[0] - p1[0]) / tension;
    const cp2y = p2[1] - (p3[1] - p1[1]) / tension;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2[0]} ${p2[1]}`;
  }

  return d;
}

export function niceMax(value: number): number {
  if (value <= 4) return 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
  const normalized = value / magnitude;
  let niceNormalized: number;
  if (normalized <= 2) niceNormalized = 2;
  else if (normalized <= 5) niceNormalized = 5;
  else niceNormalized = 10;
  return niceNormalized * magnitude;
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value);
}

/** A labeled stat with a leading icon glyph, used by the repo, top-repo, and badge cards. */
export function iconStat(
  x: number,
  y: number,
  icon: IconKey,
  value: string,
  label: string,
  theme: Theme,
  color: string = theme.series,
): string {
  return `
    ${iconGlyph(icon, x, y, 20, color)}
    <text x="${x + 30}" y="${y + 20}" font-size="22" font-weight="800" fill="${theme.primaryText}">${escapeXml(value)}</text>
    <text x="${x + 30}" y="${y + 38}" font-size="11" fill="${theme.mutedText}">${escapeXml(label)}</text>
  `;
}

export function errorCard(width: number, height: number, theme: Theme, message: string): string {
  const maxCharsPerLine = Math.max(20, Math.floor((width - 48) / 6.2));
  const lines = wrapText(message, maxCharsPerLine, 3);
  const messageLines = lines
    .map(
      (line, i) =>
        `<text x="${width / 2}" y="${height / 2 + 14 + i * 16}" text-anchor="middle" fill="${theme.mutedText}" font-size="12">${escapeXml(line)}</text>`,
    )
    .join('');

  const body = `
    ${cardBackground(width, height, theme)}
    <text x="${width / 2}" y="${height / 2 - 10}" text-anchor="middle" fill="${theme.primaryText}" font-size="15" font-weight="700">Couldn't load widget</text>
    ${messageLines}
  `;
  return svgDocument(width, height, body);
}
