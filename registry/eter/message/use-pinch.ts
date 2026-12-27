import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, type RefObject } from "react";
import { springs } from "@/registry/eter/springs/springs";

type PinchOptions = {
  onPinchIn: () => void; // fingers closer: show less
  onPinchOut: () => void; // fingers apart: show more
  /** What each finger landed on. Return false to leave the pinch to someone else. */
  accept?: (first: Element, second: Element) => boolean;
  enabled?: boolean;
};

// How far the fingers must move, relative to where they started, to count as one step.
const PINCH_IN = 0.77;
const PINCH_OUT = 1.3;
// Trackpad pinch arrives as ctrl + wheel; this much delta counts as one step.
const WHEEL_STEP = 40;
// How much the element gives under the fingers: 6% at most.
const GIVE = 0.06;

/*
 * Detects a two-finger pinch on an element. Each step calls a handler once,
 * then the distance resets, so a long pinch can step more than once.
 * Mouse pointers are ignored; trackpads work through ctrl + wheel.
 *
 * Returns the element's style: it gives a little around the fingers, then springs back.
 */
export function usePinch<T extends HTMLElement>(ref: RefObject<T | null>, options: PinchOptions) {
  const { enabled = true } = options;
  const reduce = useReducedMotion();
  const scale = useMotionValue(1);
  // Around the fingers. From its middle, a long conversation would move away from under them.
  const transformOrigin = useMotionValue("50% 50%");
  // Scaled as a picture, without painting it again on every frame. Only while it moves.
  const willChange = useMotionValue("auto");

  // Keep the latest handlers without re-attaching the listeners on every render.
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;

    const pointers = new Map<number, { x: number; y: number; target: Element }>();
    let start: number | null = null; // distance at the last step
    let landed = 1; // distance when the second finger landed
    let wheel = 0;
    let gesture = new AbortController(); // its listeners go away when the last finger lifts

    const distance = () => {
      const [a, b] = [...pointers.values()];
      return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      const target = event.target as Element & GlobalEventHandlers;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, target });
      // When the level changes, the text under the finger goes away and the card can get shorter.
      // From then on Chrome sends the finger's events to whatever is under it, and Safari to
      // the text that's gone. So it's followed from both; hearing an event twice does nothing.
      const places: GlobalEventHandlers[] = [window, target];
      for (const place of places) {
        place.addEventListener("pointermove", onPointerMove, { signal: gesture.signal });
        place.addEventListener("pointerup", onPointerEnd, { signal: gesture.signal });
        place.addEventListener("pointercancel", onPointerEnd, { signal: gesture.signal });
      }
      if (pointers.size !== 2) return;
      const [a, b] = [...pointers.values()];
      if (latest.current.accept?.(a.target, b.target) === false) return;
      start = landed = distance();
      scale.stop();
      willChange.set("transform");
      const box = element.getBoundingClientRect();
      transformOrigin.set(`${(a.x + b.x) / 2 - box.x}px ${(a.y + b.y) / 2 - box.y}px`);
    };

    const onPointerMove = (event: PointerEvent) => {
      const pointer = pointers.get(event.pointerId);
      if (!pointer) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (pointers.size !== 2 || start === null) return;

      const current = distance();
      if (!reduce) scale.set(1 + Math.max(-GIVE, Math.min(GIVE, (current / landed - 1) * 0.25)));

      const ratio = current / start;
      if (ratio < PINCH_IN) {
        latest.current.onPinchIn();
        start = current;
      } else if (ratio > PINCH_OUT) {
        latest.current.onPinchOut();
        start = current;
      }
    };

    const onPointerEnd = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size === 0) {
        gesture.abort();
        gesture = new AbortController();
      }
      if (pointers.size >= 2 || start === null) return;
      start = null;
      animate(scale, 1, { ...springs.snappy, onComplete: () => willChange.set("auto") });
    };

    const onWheel = (event: WheelEvent) => {
      // Already handled by something inside, like a message in a zoomable conversation.
      if (!event.ctrlKey || event.defaultPrevented) return;
      event.preventDefault(); // stop the page from zooming
      wheel += event.deltaY;
      if (wheel > WHEEL_STEP) {
        latest.current.onPinchIn();
        wheel = 0;
      } else if (wheel < -WHEEL_STEP) {
        latest.current.onPinchOut();
        wheel = 0;
      }
    };

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      gesture.abort();
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("wheel", onWheel);
    };
  }, [ref, enabled, reduce, scale, transformOrigin, willChange]);

  return { scale, transformOrigin, willChange };
}
