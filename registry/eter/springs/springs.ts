import type { TargetAndTransition, Transition } from "motion/react";

// The four spring presets every eter-ui component uses (see Principles → Motion).
export const springs = {
  snappy: { type: "spring", stiffness: 420, damping: 20 },
  elastic: { type: "spring", stiffness: 380, damping: 18 },
  drop: { type: "spring", stiffness: 260, damping: 11 },
  soft: { type: "spring", stiffness: 300, damping: 24 },
} satisfies Record<string, Transition>;

// For heights that close to 0. The Soft spring overshoots, and past 0 that means a negative
// height: the browser ignores it and the card freezes, then jumps. More damping, no overshoot.
export const collapse = { ...springs.soft, damping: 36 } satisfies Transition;

// eterCore's reveal curve, from its website: fast start, long soft landing.
// For wipes and masks, where a spring would overshoot the edge.
export const reveal = {
  duration: 0.8,
  ease: [0.23, 1, 0.75, 1],
} satisfies Transition;

// Where a blur-in ends. blur(0px) looks sharp but it's still a filter, and the browser runs it
// again on every frame of whatever moves inside. So it comes off when the animation is over.
export const sharp = {
  filter: "blur(0px)",
  transitionEnd: { filter: "none" },
} satisfies TargetAndTransition;
