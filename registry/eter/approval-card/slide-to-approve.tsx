"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { SilverShimmer } from "@/registry/eter/silver-shimmer/silver-shimmer";
import { springs } from "@/registry/eter/springs/springs";

const DROP = 44; // px, the drop at rest
const GAP = 6; // px between the drop and the edge of the track
const APPROVE_AT = 0.8; // how much of the track counts as a yes

type SlideToApproveProps = {
  /** Shared with the notch, so the drop can fly there. */
  dropId: string;
  pending: boolean;
  reduce: boolean;
  onApprove: () => void;
};

/*
 * The drop stretches from where it rests to the finger, like something liquid.
 * Let go past 80% and it's approved; before that, it springs back.
 * It's a shortcut for pointers: keyboards and screen readers use the buttons.
 */
export function SlideToApprove({ dropId, pending, reduce, onApprove }: SlideToApproveProps) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; travel: number } | null>(null);
  const [ready, setReady] = useState(false);

  const pulled = useMotionValue(0);
  // Below 0 the spring is overshooting: the drop squashes a little instead of vanishing.
  const width = useTransform(pulled, (value) => DROP + (value < 0 ? value / 5 : value));
  const hint = useTransform(pulled, [0, 100], [1, 0]);

  function onPointerDown(event: PointerEvent<HTMLSpanElement>) {
    event.stopPropagation(); // in a queue, the card would start a swipe too
    if (!track.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pulled.stop(); // still springing back from the last try? The finger wins.
    start.current = { x: event.clientX, travel: track.current.clientWidth - DROP - GAP * 2 };
  }

  function onPointerMove(event: PointerEvent<HTMLSpanElement>) {
    if (!start.current) return;
    const { x, travel } = start.current;
    const distance = Math.min(Math.max(event.clientX - x, 0), travel);
    pulled.set(distance);
    setReady(distance >= travel * APPROVE_AT);
  }

  function onPointerUp(event: PointerEvent<HTMLSpanElement>) {
    if (!start.current) return;
    start.current = null;
    // Only when the finger lets go. A call or a gesture of the phone can end the touch too
    // (pointercancel), and that's not a yes.
    if (ready && event.type === "pointerup") return onApprove();
    setReady(false);
    animate(pulled, 0, reduce ? { duration: 0 } : springs.elastic);
  }

  return (
    <div ref={track} aria-hidden className="relative mt-4 h-14 rounded-full bg-primary text-sm shadow-sm">
      {pending ? (
        <motion.span style={{ opacity: hint }} className="absolute inset-0 grid place-items-center pl-8 font-medium">
          <SilverShimmer on="contrast">Slide to approve</SilverShimmer>
        </motion.span>
      ) : null}
      {/* Where the drop has to get to. */}
      <span className="absolute top-1.5 right-1.5 size-11 rounded-full inset-ring inset-ring-primary-foreground/20" />
      {pending ? (
        <motion.span
          layoutId={dropId}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ width }}
          // Not in style: next to a motion value its order can change between server and browser.
          initial={false}
          animate={{ borderRadius: 999 }}
          className="absolute top-1.5 left-1.5 flex h-11 cursor-grab touch-none items-center justify-end bg-brand text-brand-foreground active:cursor-grabbing"
        >
          <span className="grid size-11 shrink-0 place-items-center">
            {ready ? <Check className="size-5" /> : <ArrowRight className="size-5" />}
          </span>
        </motion.span>
      ) : null}
    </div>
  );
}
