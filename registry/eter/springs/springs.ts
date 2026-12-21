import type { Transition } from "motion/react";

// The four spring presets every eter-ui component uses (see Principles → Motion).
export const springs = {
  snappy: { type: "spring", stiffness: 420, damping: 20 },
  elastic: { type: "spring", stiffness: 380, damping: 18 },
  drop: { type: "spring", stiffness: 260, damping: 11 },
  soft: { type: "spring", stiffness: 300, damping: 24 },
} satisfies Record<string, Transition>;

// eterCore's reveal curve, from its website: fast start, long soft landing.
// For wipes and masks, where a spring would overshoot the edge.
export const reveal = {
  duration: 0.8,
  ease: [0.23, 1, 0.75, 1],
} satisfies Transition;
