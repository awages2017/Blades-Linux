import type { CSSProperties, ReactNode } from 'react';
import { edgePath, edgeX, H, pagePath, tabPath, type PageShape } from './pageShape';

export const PAGE_W = 2160;

const animated = (d: string): CSSProperties => ({ d: `path("${d}")` }) as CSSProperties;

/**
 * One blade drawn as a curved page: brushed silver for closed blades, glossy blade colour for the
 * open one. Shading is drawn as strokes along the curved edge (clipped to the page) so highlights
 * and shadows follow the curve, as on the original. The label sits on the tab.
 */
export function BladePage(props: {
  id: string;
  label: string;
  shape: PageShape;
  active: boolean;
  strip: number; // visible width of this page before the next one covers it
  children?: ReactNode;
}) {
  const { id, shape, active } = props;
  const edge = animated(edgePath(shape));
  const outline = animated(pagePath(shape, PAGE_W));
  return (
    <>
      <svg className={`page-svg ${active ? 'active' : ''}`} width={PAGE_W} height={H} viewBox={`0 0 ${PAGE_W} ${H}`} aria-hidden>
        <defs>
          <clipPath id={`clip-${id}`}>
            <path style={outline} />
          </clipPath>
          <linearGradient id={`colour-${id}`} x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="color-mix(in srgb, var(--c) 45%, #000)" />
            <stop offset="0.1" stopColor="color-mix(in srgb, var(--c) 85%, #000)" />
            <stop offset="0.32" stopColor="color-mix(in srgb, var(--c) 82%, #fff)" />
            <stop offset="0.6" stopColor="var(--c)" />
            <stop offset="0.9" stopColor="color-mix(in srgb, var(--c) 78%, #000)" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--c) 45%, #000)" />
          </linearGradient>
        </defs>
        {/* shadow this page casts on the page beneath it */}
        <path className="pg-shadow wide" style={edge} />
        <path className="pg-shadow" style={edge} />
        <path className="pg-fill" style={{ ...outline, fill: active ? `url(#colour-${id})` : undefined }} />
        <g clipPath={`url(#clip-${id})`}>
          <path className="pg-sheen wide" style={edge} />
          <path className="pg-sheen" style={edge} />
          <path className="pg-tab" style={animated(tabPath(shape, props.strip))} />
          <path className="pg-tab-sheen" style={edge} />
          <rect className="pg-drum" x="0" y="0" width={PAGE_W} height={H} />
        </g>
        <path className="pg-edge-dark" style={edge} />
        <path className="pg-edge-light" style={edge} />
      </svg>
      <div className="page-label" style={{ top: shape.tabTop + 24, left: edgeX(shape.tabTop + 120, shape) + 2, width: props.strip - 8 }}>
        {props.label}
      </div>
      {props.children}
    </>
  );
}

/** Gradients shared by every page; rendered once by the dashboard. */
export function PageDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        {/* Tab surface shading, fading in at the tab's top and out along its bottom curve. */}
        <linearGradient id="tab-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d545b" stopOpacity="0" />
          <stop offset="0.04" stopColor="#4d545b" stopOpacity="0.22" />
          <stop offset="0.72" stopColor="#4d545b" stopOpacity="0.2" />
          <stop offset="1" stopColor="#4d545b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="tab-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.04" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.72" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* Drum shading: the surface turns away from you at the top and bottom. */}
        <linearGradient id="drum" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.42" />
          <stop offset="0.14" stopColor="#000" stopOpacity="0.08" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="0.88" stopColor="#000" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
      </defs>
    </svg>
  );
}
