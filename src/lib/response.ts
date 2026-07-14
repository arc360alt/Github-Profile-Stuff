export const SVG_HEADERS = {
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600',
} as const;

export function svgResponse(svg: string): Response {
  // Always 200: these are <img src> targets, and browsers show a
  // broken-image icon for non-2xx responses regardless of body content, even
  // when the body is a perfectly valid error-state SVG.
  return new Response(svg, { status: 200, headers: SVG_HEADERS });
}
