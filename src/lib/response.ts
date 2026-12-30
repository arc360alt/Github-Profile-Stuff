export const SVG_HEADERS = {
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600',
} as const;

// Error cards must never be cached: otherwise a transient failure (bad token,
// rate limit, GitHub outage) keeps being served from browser/CDN caches long
// after the underlying problem is fixed.
export const SVG_ERROR_HEADERS = {
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'no-store, max-age=0',
} as const;

export function svgResponse(svg: string): Response {
  // Always 200: these are <img src> targets, and browsers show a
  // broken-image icon for non-2xx responses regardless of body content, even
  // when the body is a perfectly valid error-state SVG.
  return new Response(svg, { status: 200, headers: SVG_HEADERS });
}

/** Like svgResponse, but uncacheable — use for error-state cards. */
export function svgErrorResponse(svg: string): Response {
  return new Response(svg, { status: 200, headers: SVG_ERROR_HEADERS });
}
