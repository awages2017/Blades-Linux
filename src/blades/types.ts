import type { ReactNode } from 'react';

export interface BladeContext {
  openPage: (page: PageId) => void;
  comingSoon: (feature: string, phase: number) => void;
}

export type PageId = 'launcherSettings' | 'controllers' | 'themes';

export interface BladeDef {
  id: string;
  title: string;      // spine label
  heading: string;    // header inside the blade
  color: string;      // main colour
  colorDark: string;  // gradient end / text-on-white colour
  render: (ctx: BladeContext) => ReactNode;
}
