"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { sharp, springs } from "@/registry/eter/springs/springs";

export type VersionsProps = {
  /** One child per version, oldest first. */
  children: ReactNode;
  /** Controlled version, from 0. Leave it out to let the component keep its own. */
  index?: number;
  /** Starts on the newest version unless you say otherwise. */
  defaultIndex?: number;
  /** The person moved to another version. */
  onIndexChange?: (index: number) => void;
  /** Accessible name of the group, "Answer versions" by default. */
  label?: string;
  className?: string;
};

const SWIPE_DISTANCE = 70; // px
const FLICK_SPEED = 0.5; // px per ms

// Past the first or last version, the swipe meets resistance.
const rubberBand = (distance: number) => distance / (1 + Math.abs(distance) / 60);

/*
 * Regenerated answers, one at a time. Swipe sideways to move between them,
 * or use the arrows. A second finger cancels the swipe, so pinch still works.
 */
export function Versions({
  children,
  index: controlledIndex,
  defaultIndex,
  onIndexChange,
  label = "Answer versions",
  className,
}: VersionsProps) {
  const reduce = useReducedMotion();
  const items = Children.toArray(children);
  const count = items.length;
  const [ownIndex, setOwnIndex] = useState(defaultIndex ?? count - 1);
  const index = Math.min(Math.max(controlledIndex ?? ownIndex, 0), count - 1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [announcement, setAnnouncement] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  // The active dot stretches as you pull.
  const activeDotWidth = useTransform(x, (value) => 18 + Math.min(Math.abs(value), 90) / 3);

  function go(next: number) {
    if (next < 0 || next >= count || next === index) return;
    setDirection(next > index ? 1 : -1);
    if (controlledIndex === undefined) setOwnIndex(next);
    onIndexChange?.(next);
    setAnnouncement(`Version ${next + 1} of ${count}`);
  }

  // The listeners live outside React's render, so they read the latest values from refs.
  const latest = useRef({ index, go });
  useEffect(() => {
    latest.current = { index, go };
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || count < 2) return;
    const settle = reduce ? { duration: 0 } : springs.elastic;
    const pointers = new Set<number>();
    let start: { x: number; y: number } | null = null;
    let last = { x: 0, t: 0 };
    let velocity = 0;
    let swiping = false;

    const cancel = () => {
      start = null;
      swiping = false;
      animate(x, 0, settle);
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return; // desktop uses the arrows
      pointers.add(event.pointerId);
      if (pointers.size > 1) return cancel(); // two fingers: that's a pinch
      start = { x: event.clientX, y: event.clientY };
      last = { x: event.clientX, t: event.timeStamp };
      velocity = 0;
    };

    const onMove = (event: PointerEvent) => {
      if (!start || pointers.size !== 1 || !pointers.has(event.pointerId)) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!swiping) {
        if (Math.abs(dx) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          start = null; // vertical: let the page scroll
          return;
        }
        swiping = true;
        x.stop(); // still settling from the last swipe? The finger wins.
      }
      velocity = (event.clientX - last.x) / Math.max(1, event.timeStamp - last.t);
      last = { x: event.clientX, t: event.timeStamp };
      const { index: current } = latest.current;
      const atEdge = (dx > 0 && current === 0) || (dx < 0 && current === count - 1);
      x.set(atEdge ? rubberBand(dx) : dx);
    };

    const onUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (!start) return;
      if (swiping) {
        const distance = x.get();
        const { index: current, go: goTo } = latest.current;
        if ((distance < -SWIPE_DISTANCE || velocity < -FLICK_SPEED) && current < count - 1) goTo(current + 1);
        else if ((distance > SWIPE_DISTANCE || velocity > FLICK_SPEED) && current > 0) goTo(current - 1);
      }
      cancel();
    };

    element.addEventListener("pointerdown", onDown);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerup", onUp);
    element.addEventListener("pointercancel", onUp);
    return () => {
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", onUp);
      element.removeEventListener("pointercancel", onUp);
    };
  }, [count, reduce, x]);

  const offset = reduce ? 0 : 48;

  return (
    <div role="group" aria-label={label} className={cn("flex flex-col gap-2", className)}>
      <div ref={ref} className="relative flex touch-pan-y flex-col">
        <motion.div style={{ x }} className="flex flex-col">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              initial={{ x: offset * direction, opacity: 0, filter: reduce ? "none" : "blur(6px)" }}
              animate={{ x: 0, opacity: 1, ...sharp }}
              exit={{ x: -offset * direction, opacity: 0, filter: reduce ? "none" : "blur(6px)" }}
              transition={reduce ? { duration: 0 } : { ...springs.soft, opacity: { duration: 0.2 } }}
              className="flex flex-col"
            >
              {items[index]}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {count > 1 ? (
        <div className="flex items-center gap-1 self-start pl-1 text-muted-foreground">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="grid size-8 place-items-center rounded-full transition-colors hover:bg-card disabled:opacity-40"
          >
            <ChevronLeft aria-hidden className="size-4" />
            <span className="sr-only">Previous version</span>
          </button>
          <div aria-hidden className="flex items-center gap-1">
            {items.map((_, item) => (
              <motion.span
                key={item}
                layout
                transition={reduce ? { duration: 0 } : springs.snappy}
                style={{ width: item === index ? activeDotWidth : 6 }}
                // Not in style: next to a motion value its order can change between server and browser.
                initial={false}
                animate={{ borderRadius: 999 }}
                className={cn("h-1.5", item === index ? "bg-brand" : "bg-border")}
              />
            ))}
          </div>
          <span className="ml-1 font-mono text-xs tabular-nums">
            {index + 1}/{count}
          </span>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === count - 1}
            className="grid size-8 place-items-center rounded-full transition-colors hover:bg-card disabled:opacity-40"
          >
            <ChevronRight aria-hidden className="size-4" />
            <span className="sr-only">Next version</span>
          </button>
          <span role="status" className="sr-only">
            {announcement}
          </span>
        </div>
      ) : null}
    </div>
  );
}
