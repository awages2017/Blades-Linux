import { useEffect, useRef } from 'react';
import type { Action, DeviceKind } from './actions';
import { input } from './InputManager';

/**
 * Input layers: the most recently mounted (topmost) layer receives actions first.
 * A handler returns true if it consumed the action; otherwise it falls through to the next layer.
 */
export type LayerHandler = (action: Action, info: { repeat: boolean; device: DeviceKind }) => boolean | void;

interface Layer { id: number; handler: { current: LayerHandler }; enabled: { current: boolean } }

const stack: Layer[] = [];
let nextId = 1;
let wired = false;

function wire() {
  if (wired) return;
  wired = true;
  input.onAction((action, info) => {
    for (let i = stack.length - 1; i >= 0; i--) {
      const layer = stack[i];
      if (!layer.enabled.current) continue;
      if (layer.handler.current(action, info)) return;
    }
  });
}

export function useInputLayer(handler: LayerHandler, enabled = true) {
  const handlerRef = useRef(handler);
  const enabledRef = useRef(enabled);
  handlerRef.current = handler;
  enabledRef.current = enabled;
  useEffect(() => {
    wire();
    const layer: Layer = { id: nextId++, handler: handlerRef, enabled: enabledRef };
    stack.push(layer);
    return () => {
      const i = stack.indexOf(layer);
      if (i >= 0) stack.splice(i, 1);
    };
  }, []);
}
