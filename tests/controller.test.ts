import { describe, expect, it } from 'vitest';
import { describeController, isSteamVirtual } from '../shared/controller';

describe('describeController', () => {
  it('identifies a DualSense by SDL type and product id', () => {
    expect(describeController({ type: 'ps5', vendor: 0x054c, product: 0x0ce6, name: 'PS5 Controller' })).toEqual({ kind: 'ps', model: 'DualSense' });
    expect(describeController({ type: 'ps5', vendor: 0x054c, product: 0x0df2, name: null }).model).toBe('DualSense Edge');
  });
  it('identifies a DualShock 4 even without a type', () => {
    expect(describeController({ type: null, vendor: 0x054c, product: 0x09cc, name: 'Wireless Controller' })).toEqual({ kind: 'ps', model: 'DualShock 4' });
  });
  it('identifies Xbox and generic pads', () => {
    expect(describeController({ type: 'xboxOne', vendor: 0x045e, product: 0x0b13, name: 'Xbox' }).kind).toBe('xbox');
    expect(describeController({ type: null, vendor: 0x2dc8, product: 1, name: '8BitDo' })).toEqual({ kind: 'generic', model: '8BitDo' });
  });
});

describe('isSteamVirtual', () => {
  it("skips Steam Input's virtual pads", () => {
    expect(isSteamVirtual({ vendor: 0x28de, product: 0x11ff, name: 'Steam Virtual Gamepad' })).toBe(true);
    expect(isSteamVirtual({ vendor: 0x054c, product: 0x0ce6, name: 'DualSense' })).toBe(false);
  });
});
