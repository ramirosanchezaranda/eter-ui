import { useEffect, useRef, type RefObject } from "react";

type PinchOptions = {
  onPinchIn: () => void; // fingers closer: show less
  onPinchOut: () => void; // fingers apart: show more
  enabled?: boolean;
};

// How far the fingers must move, relative to where they started, to count as one step.
const PINCH_IN = 0.77;
const PINCH_OUT = 1.3;
// Trackpad pinch arrives as ctrl + wheel; this much delta counts as one step.
const WHEEL_STEP = 40;

/*
 * Detects a two-finger pinch on an element. Each step calls a handler once,
 * then the distance resets, so a long pinch can step more than once.
 * Mouse pointers are ignored; trackpads work through ctrl + wheel.
 */
export function usePinch<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { onPinchIn, onPinchOut, enabled = true }: PinchOptions,
) {
  // Keep the latest handlers without re-attaching the listeners on every render.
  const handlers = useRef({ onPinchIn, onPinchOut });
  useEffect(() => {
    handlers.current = { onPinchIn, onPinchOut };
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;

    const pointers = new Map<number, { x: number; y: number }>();
    let start: number | null = null;
    let wheel = 0;

    const distance = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2) start = distance();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size !== 2 || start === null) return;

      const current = distance();
      const ratio = current / start;
      if (ratio < PINCH_IN) {
        handlers.current.onPinchIn();
        start = current;
      } else if (ratio > PINCH_OUT) {
        handlers.current.onPinchOut();
        start = current;
      }
    };

    const onPointerEnd = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) start = null;
    };

    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault(); // stop the page from zooming
      wheel += event.deltaY;
      if (wheel > WHEEL_STEP) {
        handlers.current.onPinchIn();
        wheel = 0;
      } else if (wheel < -WHEEL_STEP) {
        handlers.current.onPinchOut();
        wheel = 0;
      }
    };

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerup", onPointerEnd);
    element.addEventListener("pointercancel", onPointerEnd);
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", onPointerEnd);
      element.removeEventListener("pointercancel", onPointerEnd);
      element.removeEventListener("wheel", onWheel);
    };
  }, [ref, enabled]);
}
