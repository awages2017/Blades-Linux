import type { ReactNode } from 'react';
import type { Action } from '../input/actions';

export interface BladeContext {
  openPage: (page: PageId) => void;
  comingSoon: (feature: string, phase: number) => void;
}

export type PageId = 'launcherSettings' | 'controllers' | 'themes' | 'library';

export interface BladeDef {
  id: string;
  title: string;      // spine label
  heading: string;    // header inside the blade
  color: string;      // main colour
  colorDark: string;  // gradient end / text-on-white colour
  render: (ctx: BladeContext) => ReactNode;
  /** Extra prompts shown stacked in the footer's bottom-left corner. */
  hints?: { action: Action; label: string }[];
}
