"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Pin, PinOff } from "lucide-react";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { neckPath, shrink } from "@/registry/eter/neck/neck";
import { sharp, springs } from "@/registry/eter/springs/springs";
import { siteName } from "./site-name";
import type { Source } from "./sources";

const RADIUS = 12; // px, a source's drop at rest
const BREAKS_AT = 84; // px of pull before the drop breaks off
const IS_A_TAP = 8; // px: less than this opens the link

type SourceItemProps = {
  source: Source;
  /** What to call it: its site, or its title. */
  name: string;
  number: number;
  /** Shared with the pinned card, so the drop can fly between the two. */
  dropId: string;
  open: boolean;
  pinned: boolean;
  reduce: boolean;
  onPinnedChange: (pinned: boolean) => void;
};

/* One source: a chip, or a row when the list is open. Pull it and its drop stretches out. */
export function SourceItem({ source, name, number, dropId, open, pinned, reduce, onPinnedChange }: SourceItemProps) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const pulled = useRef(false);
  const [stretching, setStretching] = useState(false);

  // Where the drop is, from its place in the chip. The neck and the drop left behind follow it.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const neck = useTransform([x, y], ([dx, dy]: number[]) => neckPath(dx, dy, { radius: RADIUS, breaksAt: BREAKS_AT }));
  const rest = useTransform([x, y], ([dx, dy]: number[]) => shrink(RADIUS, Math.hypot(dx, dy) / BREAKS_AT));

  function onPointerDown(event: PointerEvent<HTMLAnchorElement>) {
    if (pinned || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId); // a fast pull leaves the chip in one move
    start.current = { x: event.clientX, y: event.clientY };
    pulled.current = false;
  }

  function onPointerMove(event: PointerEvent<HTMLAnchorElement>) {
    if (!start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    if (!pulled.current) {
      if (Math.hypot(dx, dy) < IS_A_TAP) return;
      pulled.current = true;
      setStretching(true);
      // Still bouncing from the last pull? Stop the spring, or it fights the finger.
      x.stop();
      y.stop();
    }
    x.set(dx);
    y.set(dy);
  }

  function onPointerUp(event: PointerEvent<HTMLAnchorElement>) {
    if (!start.current) return;
    start.current = null;
    if (!pulled.current) return;
    setTimeout(() => (pulled.current = false)); // after the click that may follow this event
    if (event.type === "pointerup" && Math.hypot(x.get(), y.get()) >= BREAKS_AT) {
      setStretching(false);
      onPinnedChange(true);
      // The drop flies from here to the card; when it comes back, it starts in its place.
      requestAnimationFrame(() => {
        x.jump(0);
        y.jump(0);
      });
      return;
    }
    const back = reduce ? { duration: 0 } : springs.drop;
    animate(x, 0, back);
    animate(y, 0, { ...back, onComplete: () => setStretching(false) });
  }

  function onClick(event: MouseEvent) {
    if (pulled.current) event.preventDefault(); // it was a pull, not a tap
  }

  return (
    <motion.li
      layout={!reduce}
      initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, ...sharp }}
      transition={
        reduce ? { duration: 0 } : { ...springs.soft, delay: (number - 1) * 0.05, layout: springs.soft }
      }
      style={{ borderRadius: 18 }}
      className={cn("relative m-0 flex max-w-full items-center bg-card shadow-sm", stretching && "z-10")}
    >
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer"
        draggable={false}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
        className={cn(
          "flex min-w-0 flex-1 touch-pan-y items-center gap-2 rounded-[18px] text-sm no-underline select-none",
          open ? "gap-3 py-2 pr-2 pl-2.5" : "h-9 pr-3.5 pl-1.5",
        )}
      >
        <span className="relative grid size-6 shrink-0 place-items-center">
          {stretching ? (
            <svg aria-hidden className="pointer-events-none absolute top-3 left-3 size-px overflow-visible fill-brand">
              <motion.circle r={rest} />
              <motion.path d={neck} />
            </svg>
          ) : null}
          {pinned ? null : (
            <motion.span
              layoutId={dropId}
              style={{ x, y }}
              initial={false}
              animate={{ borderRadius: 999 }}
              // It shows up orange, when it arrives and when it comes back from a card, then cools down.
              className={cn(
                "absolute inset-0",
                stretching ? "bg-brand" : "bg-muted transition-colors duration-700 motion-safe:starting:bg-brand",
              )}
            />
          )}
          <motion.span
            style={{ x, y }}
            className={cn(
              "relative font-mono text-xs tabular-nums",
              stretching || pinned ? "text-brand-foreground" : "text-muted-foreground",
              pinned && "grid size-6 place-items-center rounded-full bg-brand",
            )}
          >
            {number}
          </motion.span>
        </span>
        <motion.span layout={reduce ? false : "position"} className="flex min-w-0 flex-col">
          {open ? <span className="truncate font-medium">{source.title ?? name}</span> : null}
          <span className={cn("truncate", open && "text-xs text-muted-foreground")}>
            {open ? siteName(source.url) : name}
          </span>
        </motion.span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      {open ? (
        <button
          type="button"
          aria-pressed={pinned}
          onClick={() => onPinnedChange(!pinned)}
          className="mr-1.5 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {pinned ? <PinOff aria-hidden className="size-4" /> : <Pin aria-hidden className="size-4" />}
          <span className="sr-only">Pin {name}</span>
        </button>
      ) : null}
    </motion.li>
  );
}
