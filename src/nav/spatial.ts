import type { Action } from '../input/actions';

/**
 * Spatial navigation over real DOM focus.
 * Any element with [data-nav] inside the active scope is focusable; directions pick the
 * nearest candidate geometrically, so layouts don't need hand-wired neighbours.
 */
type Dir = 'up' | 'down' | 'left' | 'right';

export function focusables(scope: HTMLElement): HTMLElement[] {
  return Array.from(scope.querySelectorAll<HTMLElement>('[data-nav]')).filter(
    (el) => el.offsetParent !== null && !el.hasAttribute('data-nav-disabled'),
  );
}

/**
 * Focus without the browser's scrollIntoView, which would also scroll the fixed stage.
 * Only containers marked [data-scroll] scroll, keeping the focused item comfortably in view.
 */
export function focusEl(el: HTMLElement | null | undefined) {
  if (!el) return false;
  el.focus({ preventScroll: true });
  const box = el.closest<HTMLElement>('[data-scroll]');
  if (box) {
    const margin = 24;
    const top = el.offsetTop - box.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top - margin < box.scrollTop) box.scrollTo({ top: Math.max(0, top - margin), behavior: 'smooth' });
    else if (bottom + margin > box.scrollTop + box.clientHeight)
      box.scrollTo({ top: bottom + margin - box.clientHeight, behavior: 'smooth' });
  }
  return true;
}

export function focusFirst(scope: HTMLElement | null, preferId?: string | null) {
  if (!scope) return false;
  const all = focusables(scope);
  const preferred = preferId ? all.find((el) => el.dataset.navId === preferId) : undefined;
  return focusEl(preferred ?? scope.querySelector<HTMLElement>('[data-nav-default]') ?? all[0]);
}

export function findNeighbour(scope: HTMLElement, from: HTMLElement, dir: Dir): HTMLElement | null {
  const r = from.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  let best: HTMLElement | null = null;
  let bestScore = Infinity;
  for (const el of focusables(scope)) {
    if (el === from) continue;
    const c = el.getBoundingClientRect();
    const ex = c.left + c.width / 2;
    const ey = c.top + c.height / 2;
    let primary: number;
    let ortho: number;
    switch (dir) {
      case 'up': primary = r.top - c.bottom; ortho = Math.abs(ex - cx); if (ey >= cy - 1) continue; break;
      case 'down': primary = c.top - r.bottom; ortho = Math.abs(ex - cx); if (ey <= cy + 1) continue; break;
      case 'left': primary = r.left - c.right; ortho = Math.abs(ey - cy); if (ex >= cx - 1) continue; break;
      case 'right': primary = c.left - r.right; ortho = Math.abs(ey - cy); if (ex <= cx + 1) continue; break;
    }
    // Overlapping in the orthogonal axis counts as perfectly aligned.
    const overlaps = dir === 'up' || dir === 'down'
      ? c.left < r.right && c.right > r.left
      : c.top < r.bottom && c.bottom > r.top;
    const score = Math.max(primary, 0) + (overlaps ? 0 : ortho * 2.5);
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}

/** Returns true if the action moved focus or activated an element. */
export function navigate(action: Action, scope: HTMLElement | null): 'moved' | 'activated' | 'edge' | 'none' {
  if (!scope) return 'none';
  const active = document.activeElement as HTMLElement | null;
  const inside = active && scope.contains(active) && active.hasAttribute('data-nav');
  if (action === 'confirm') {
    if (inside) {
      active!.click();
      return 'activated';
    }
    return focusFirst(scope) ? 'moved' : 'none';
  }
  if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
    if (!inside) return focusFirst(scope) ? 'moved' : 'none';
    const next = findNeighbour(scope, active!, action);
    if (!next) return 'edge';
    focusEl(next);
    return 'moved';
  }
  return 'none';
}
