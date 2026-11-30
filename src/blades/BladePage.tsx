import type { CSSProperties, ReactNode } from 'react';
// PageDefs below supplies the shared gradients used by every page.
import { edgePath, EDGE_X, H, pagePath, TAB_DEPTH, tabBandPath, type PageShape } from './pageShape';

export const PAGE_W = 2160;
/** Width of the coloured tab strip on the open blade, before its content starts. */
export const ACTIVE_STRIP = 50;

const animated = (d: string): CSSProperties => ({ d: `path("${d}")` }) as CSSProperties;

/**
 * One blade drawn as a curved page: silver for closed blades, glossy blade colour for the open one.
 * Its label sits on the tab; children (the blade's content) are laid over the open page.
 */
export function BladePage(props: {
  id: string;
  label: string;
  shape: PageShape;
  active: boolean;
  strip: number;      // visible width of this page before the next one covers it
  children?: ReactNode;
}) {
  const { id, shape, active } = props;
  const fill = active ? `url(#page-colour-${id})` : 'url(#page-silver)';
  return (
    <>
      <svg className="page-svg" width={PAGE_W} height={H} viewBox={`0 0 ${PAGE_W} ${H}`} aria-hidden>
        <defs>
          <linearGradient id={`page-colour-${id}`} x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--cd)" />
            <stop offset="0.08" stopColor="color-mix(in srgb, var(--c) 78%, #000)" />
            <stop offset="0.3" stopColor="color-mix(in srgb, var(--c) 80%, #fff)" />
            <stop offset="0.55" stopColor="var(--c)" />
            <stop offset="0.86" stopColor="color-mix(in srgb, var(--c) 82%, #000)" />
            <stop offset="1" stopColor="var(--cd)" />
          </linearGradient>
        </defs>
        {/* soft shadow the page casts on the one beneath it */}
        <path className="page-shadow wide" style={animated(edgePath(shape))} />
        <path className="page-shadow" style={animated(edgePath(shape))} />
        <path className="page-fill" style={{ ...animated(pagePath(shape, PAGE_W)), fill }} />
        {active && <path className="page-gloss" style={animated(pagePath(shape, PAGE_W))} />}
        <path className={`page-tab ${active ? 'active' : ''}`} style={animated(tabBandPath(shape, props.strip))} />
        <path className="page-edge-dark" style={animated(edgePath(shape))} />
        <path className="page-edge-light" style={animated(edgePath(shape))} />
      </svg>
      <div
        className="page-label"
        style={{ top: shape.tabTop + 22, left: EDGE_X - TAB_DEPTH + 2, width: props.strip - 4 }}
      >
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
        <linearGradient id="page-silver" x1="0" y1="0" x2="230" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7b8187" />
          <stop offset="0.06" stopColor="#a9aeb3" />
          <stop offset="0.14" stopColor="#e9ebed" />
          <stop offset="0.21" stopColor="#ffffff" />
          <stop offset="0.33" stopColor="#e4e6e9" />
          <stop offset="0.6" stopColor="#d3d6da" />
          <stop offset="1" stopColor="#aeb3b8" />
        </linearGradient>
        {/* Fades the tab shading in and out vertically (relative to each tab band). */}
        <linearGradient id="tab-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3c434a" stopOpacity="0" />
          <stop offset="0.05" stopColor="#3c434a" stopOpacity="0.16" />
          <stop offset="0.78" stopColor="#3c434a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#3c434a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="tab-fade-active" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.05" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="0.78" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="page-gloss" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0.1" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.22" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="0.36" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
