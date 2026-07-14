import type { BadgeResult } from '../achievements';
import { TIER_COLORS } from '../achievements';
import type { Theme } from '../theme';
import { cardBackground, escapeXml, formatCompactNumber, svgDocument } from './shared';
import { iconGlyph } from './icons';

export interface BadgeCardOptions {
  username: string;
  badges: BadgeResult[];
  theme: Theme;
}

const WIDTH = 780;
const COLUMNS = 5;
const CELL_WIDTH = 140;
const CELL_HEIGHT = 150;
const GAP = 10;
const PAD_X = (WIDTH - COLUMNS * CELL_WIDTH - (COLUMNS - 1) * GAP) / 2;
const HEADER_HEIGHT = 60;

function valueLine(result: BadgeResult): string {
  const unit = result.category.unit ? ` ${result.category.unit}` : '';
  if (!result.nextTier) return `${formatCompactNumber(result.value)}${unit}`;
  return `${formatCompactNumber(result.value)} / ${formatCompactNumber(result.nextTier.threshold)}${unit}`;
}

function renderBadge(x: number, y: number, result: BadgeResult, theme: Theme): string {
  const centerX = x + CELL_WIDTH / 2;
  const circleY = y + 40;
  const tierColor = result.tier ? TIER_COLORS[result.tier.name] : theme.mutedText;
  const ringDash = result.tier ? '' : 'stroke-dasharray="3,4"';

  return `
    <circle cx="${centerX}" cy="${circleY}" r="27" fill="${theme.surface}" stroke="${tierColor}" stroke-width="2" opacity="${result.tier ? 1 : 0.55}" ${ringDash} />
    ${iconGlyph(result.category.icon, centerX - 13, circleY - 13, 26, tierColor)}
    <text x="${centerX}" y="${y + 84}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${theme.primaryText}">${escapeXml(result.category.label)}</text>
    <text x="${centerX}" y="${y + 99}" text-anchor="middle" font-size="10" font-weight="700" fill="${tierColor}">${result.tier ? result.tier.name : 'Locked'}</text>
    <text x="${centerX}" y="${y + 116}" text-anchor="middle" font-size="10" fill="${theme.mutedText}">${escapeXml(valueLine(result))}</text>
  `;
}

export function renderBadgeCardSVG({ username, badges, theme }: BadgeCardOptions): string {
  const rows = Math.ceil(badges.length / COLUMNS);
  const height = HEADER_HEIGHT + rows * CELL_HEIGHT + (rows - 1) * GAP + 20;
  const earned = badges.filter((b) => b.tier).length;

  const cells = badges
    .map((badge, i) => {
      const col = i % COLUMNS;
      const row = Math.floor(i / COLUMNS);
      const x = PAD_X + col * (CELL_WIDTH + GAP);
      const y = HEADER_HEIGHT + row * (CELL_HEIGHT + GAP);
      return renderBadge(x, y, badge, theme);
    })
    .join('');

  const body = `
    ${cardBackground(WIDTH, height, theme)}
    <text x="${WIDTH / 2}" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="${theme.primaryText}">${escapeXml(username)}'s Achievements</text>
    <text x="${WIDTH / 2}" y="46" text-anchor="middle" font-size="11" fill="${theme.mutedText}">${earned} / ${badges.length} unlocked</text>
    ${cells}
  `;

  return svgDocument(WIDTH, height, body);
}
