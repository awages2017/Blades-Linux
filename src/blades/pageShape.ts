/**
 * Geometry of a blade "page", matched to the original dashboard: every page edge is a large arc
 * over the full screen height — pages on the left bulge right ")", pages on the right bulge
 * left "(" as if wrapped round the inside of a drum. Each page has a tab sticking out of that
 * edge with a small rounded step at the top and a long S-curve at the bottom.
 * Paths always have the same number of points so CSS can animate between shapes (`d` transition).
 */
export const H = 1080;
const STEP = 10;                 // sampling step in px
export const TAB_DEPTH = 30;     // how far the tab sticks out past the page edge
export const BOW = 42;           // how far the page edge bulges at mid-height
/** x of the page edge at the very top/bottom, in the page's own coordinates. */
export const EDGE_X = BOW + TAB_DEPTH + 8;

export interface PageShape {
  side: 'left' | 'right'; // left stack (incl. the open blade) bulges ")", right stack "("
  tabTop: number;         // y where the tab begins
  tabBottom: number;      // y where the tab's bottom S-curve begins
}

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Edge bulge at height y (0 at top/bottom, BOW at the middle) — a circular-ish arc. */
export function bulge(y: number) {
  const u = (2 * y) / H - 1; // -1 .. 1
  return BOW * Math.sqrt(Math.max(0, 1 - u * u * 0.92)) - BOW * Math.sqrt(0.08);
}

export function edgeX(y: number, s: PageShape) {
  const b = bulge(y) * (BOW / (BOW - BOW * Math.sqrt(0.08)));
  const tabIn = smooth((y - (s.tabTop - 18)) / 18);    // short rounded step at the top
  const tabOut = 1 - smooth((y - s.tabBottom) / 120);  // long S-curve at the bottom
  const tab = TAB_DEPTH * Math.min(tabIn, tabOut);
  return s.side === 'left' ? EDGE_X + b - tab : EDGE_X - b - tab;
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
  return `M ${fmt(width)} -40 L ${fmt(pts[0][0])} -40 L ${pts.map(([x, y]) => `${fmt(x)} ${y}`).join(' L ')} L ${fmt(pts[pts.length - 1][0])} ${H + 40} L ${fmt(width)} ${H + 40} Z`;
}

/** Just the edge line, for the highlight/shadow strokes. */
export function edgePath(s: PageShape) {
  const pts = points(s);
  return `M ${fmt(pts[0][0])} -40 L ${pts.map(([x, y]) => `${fmt(x)} ${y}`).join(' L ')} L ${fmt(pts[pts.length - 1][0])} ${H + 40}`;
}

/**
 * The tab's own surface: between the tab edge and where the page edge would be without it.
 * Sampled with a fixed point count over the tab's height so it can animate too.
 */
export function tabPath(s: PageShape, width: number) {
  const N = 60;
  const y0 = s.tabTop - 18;
  const y1 = s.tabBottom + 120;
  const pts: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const y = y0 + ((y1 - y0) * k) / N;
    pts.push([edgeX(y, s), y]);
  }
  const right = pts.map(([x, y]) => [x + width, y] as [number, number]).reverse();
  return `M ${[...pts, ...right].map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(' L ')} Z`;
}
