/** Semantic actions the whole UI speaks. Devices map their buttons onto these. */
export type Action =
  | 'up' | 'down' | 'left' | 'right'
  | 'confirm'   // ✕ / A / Enter
  | 'back'      // ○ / B / Esc
  | 'option'    // □ / X / R
  | 'details'   // △ / Y / F
  | 'menu'      // Options / Start / M
  | 'view'      // Create / Back / V
  | 'guide'     // PS / Xbox / G
  | 'prevBlade' // L1 / LB / Q
  | 'nextBlade' // R1 / RB / E
  | 'pageUp'    // L2 / LT / PageUp
  | 'pageDown'; // R2 / RT / PageDown

export type DeviceKind = 'keyboard' | 'ps' | 'xbox' | 'generic';

export const DIRECTIONS: Action[] = ['up', 'down', 'left', 'right'];
export const isDirection = (a: Action) => DIRECTIONS.includes(a);
