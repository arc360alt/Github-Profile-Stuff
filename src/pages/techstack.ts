import type { APIRoute } from 'astro';
import { cached, TTL } from '../lib/cache';
import { isValidSkillIcon, skillIconImageUrl } from '../lib/readme/skillIcons';
import { errorCard } from '../lib/svg/shared';
import { resolveTheme } from '../lib/theme';
import { svgResponse, svgErrorResponse } from '../lib/response';

function parseIcons(url: URL): string[] {
  return (url.searchParams.get('icons') ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function parsePerLine(raw: string | null, count: number): number {
  const parsed = Number(raw);
  if (Number.isFinite(parsed) && parsed > 0) return Math.min(20, Math.round(parsed));
  return Math.min(10, count) || 1;
}

export const GET: APIRoute = async ({ url }) => {
  const theme = resolveTheme(url.searchParams.get('theme'), url.searchParams.get('accent'));
  const icons = parseIcons(url);

  if (icons.length === 0) {
    return svgErrorResponse(
      errorCard(600, 160, theme, 'Add ?icons=js,ts,react,docker,... to display a tech stack.'),
    );
  }

  const invalid = icons.filter((name) => !isValidSkillIcon(name));
  if (invalid.length > 0) {
    return svgErrorResponse(
      errorCard(600, 160, theme, `Unknown icon${invalid.length > 1 ? 's' : ''}: ${invalid.join(', ')}`),
    );
  }

  const perLine = parsePerLine(url.searchParams.get('perline'), icons.length);

  try {
    const svg = await cached(`techstack:${icons.join(',')}:${theme.name}:${perLine}`, TTL.STATIC, async () => {
      const upstream = skillIconImageUrl(icons, theme.name, perLine);
      const res = await fetch(upstream);
      if (!res.ok) throw new Error(`skillicons.dev request failed (${res.status})`);
      return res.text();
    });
    return svgResponse(svg);
  } catch {
    return svgErrorResponse(
      errorCard(600, 160, theme, "Couldn't load icons from skillicons.dev — try again shortly."),
    );
  }
};
