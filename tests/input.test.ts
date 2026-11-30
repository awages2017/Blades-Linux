import { describe, expect, it } from 'vitest';
import { deviceFromId } from '../src/input/InputManager';

describe('deviceFromId', () => {
  it('recognises a DualSense', () => {
    expect(deviceFromId('054c-0ce6-DualSense Wireless Controller')).toBe('ps');
    expect(deviceFromId('Sony Interactive Entertainment DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)')).toBe('ps');
  });
  it('recognises Xbox pads', () => {
    expect(deviceFromId('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)')).toBe('xbox');
  });
  it('falls back to generic', () => {
    expect(deviceFromId('8BitDo Pro 2')).toBe('generic');
    expect(deviceFromId('Sony Interactive Entertainment Wireless Controller')).toBe('ps');
  });
});
