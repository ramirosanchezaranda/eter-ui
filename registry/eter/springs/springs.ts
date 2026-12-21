import type { Transition } from "motion/react";

// The four spring presets every eter-ui component uses (see Principles → Motion).
export const springs = {
  snappy: { type: "spring", stiffness: 420, damping: 20 },
  elastic: { type: "spring", stiffness: 380, damping: 18 },
  drop: { type: "spring", stiffness: 260, damping: 11 },
  soft: { type: "spring", stiffness: 300, damping: 24 },
} satisfies Record<string, Transition>;
