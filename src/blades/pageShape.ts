/**
 * Geometry of a blade "page": a tall sheet whose left edge bows like a drum and carries a tab
 * that sticks out, with a short rounded step at the top and a long S-curve at the bottom.
 * Paths always have the same number of points so CSS can animate between shapes (`d` transition).
 */
export const H = 1080;
const STEP = 12;                 // sampling step in px (91 points per edge)
export const TAB_DEPTH = 30;     // how far the tab sticks out past the page edge
export const BOW = 16;           // drum curvature of the page edge
export const EDGE_X = TAB_DEPTH + BOW + 6; // page edge x (top/bottom), in the page's own coordinates

export interface PageShape {
  side: 'left' | 'right'; // left stack (incl. the open blade) bows ")", right stack bows "("
  tabTop: number;         // y where the tab begins
  tabBottom: number;      // y where the tab's bottom S-curve begins
}

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function edgeX(y: number, s: PageShape) {
  const u = (2 * y) / H - 1; // -1 .. 1
  const bow = s.side === 'left' ? -BOW * (1 - u * u) : -BOW * (1 - u * u) * 0.35 + BOW * 0.15 * u * u;
  const tabIn = smooth((y - (s.tabTop - 26)) / 26);   // short rounded step at the top
  const tabOut = 1 - smooth((y - s.tabBottom) / 110); // long S-curve at the bottom
  return EDGE_X + bow - TAB_DEPTH * Math.min(tabIn, tabOut);
}

function points(s: PageShape) {
  const pts: [number, number][] = [];
  for (let y = 0; y <= H; y += STEP) pts.push([edgeX(y, s), y]);
  return pts;
}

const fmt = (n: number) => n.toFixed(1);

/** Closed outline of the whole page (edge on the left, extends `width` to the right). */
export function pagePath(s: PageShape, width: number) {
  const pts = points(s);
  return `M ${fmt(width)} 0 L ${pts.map(([x, y]) => `${fmt(x)} ${y}`).join(' L ')} L ${fmt(width)} ${H} Z`;
}

/** Just the edge line, for the highlight/shadow strokes. */
export function edgePath(s: PageShape) {
  const pts = points(s);
  return `M ${pts.map(([x, y]) => `${fmt(x)} ${y}`).join(' L ')}`;
}

/**
 * Shading band over the tab zone (strip between this page's edge and the next page).
 * Sampled with a fixed point count over the tab's own height so it can animate too.
 */
export function tabBandPath(s: PageShape, strip: number) {
  const N = 48;
  const y0 = s.tabTop - 26;
  const y1 = s.tabBottom + 110;
  const pts: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const y = y0 + ((y1 - y0) * k) / N;
    pts.push([edgeX(y, s), y]);
  }
  const right = pts.map(([, y]) => [EDGE_X + strip, y] as [number, number]).reverse();
  return `M ${[...pts, ...right].map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(' L ')} Z`;
}
