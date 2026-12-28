"use client";

import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { springs } from "@/registry/eter/springs/springs";

export type LiveDropState = "idle" | "thinking" | "listening" | "speaking" | "done";

// Both shapes are four cubic curves, so Motion can morph one into the other.
// A drop (a circle) and eterCore's four-point sparkle ✦.
const DROP =
  "M50 32 C59.94 32 68 40.06 68 50 C68 59.94 59.94 68 50 68 C40.06 68 32 59.94 32 50 C32 40.06 40.06 32 50 32 Z";
const SPARKLE = "M50 18 C50 40 60 50 82 50 C60 50 50 60 50 82 C50 60 40 50 18 50 C40 50 50 40 50 18 Z";

export type LiveDropProps = {
  /** What the AI is doing, "idle" by default. */
  state?: LiveDropState;
  /** Voice level from 0 to 1 while speaking. Without it, the drop pulses on its own. */
  level?: number;
  /** Accessible name. Without it the drop is decorative and hidden from screen readers. */
  label?: string;
  className?: string;
};

/*
 * The AI's presence: the orange drop from eter-ui's notch.
 * idle      breathes slowly
 * thinking  stretches and squashes, like a drop of jelly
 * listening sends rings of eterCore blue outwards
 * speaking  swells with the voice level
 * done      turns into eterCore's sparkle ✦
 */
export function LiveDrop({ state = "idle", level, label, className }: LiveDropProps) {
  const reduce = useReducedMotion() ?? false;

  // Speaking with a real level: the scale follows it through a spring.
  const levelSpring = useSpring(0, springs.snappy); // it starts at rest and grows into the first level
  useEffect(() => {
    levelSpring.set(level ?? 0);
  }, [level, levelSpring]);
  const levelScale = useTransform(levelSpring, (value) => (reduce ? 1 : 1 + Math.min(Math.max(value, 0), 1) * 0.35));
  const followsLevel = state === "speaking" && level !== undefined;

  const body = reduce
    ? { animate: { scale: 1, scaleX: 1, scaleY: 1, rotate: 0 }, transition: { duration: 0 } }
    : bodyMotion(state);

  return (
    <svg
      viewBox="0 0 100 100"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      // While it loops it gets a layer of its own, so it doesn't repaint the card under it.
      className={cn("size-6 overflow-visible", state !== "done" && "will-change-transform", className)}
    >
      {state === "listening"
        ? [0, 1].map((ring) => (
            <motion.circle
              key={ring}
              cx="50"
              cy="50"
              r="18"
              fill="none"
              stroke="var(--glow)"
              strokeWidth="3"
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              initial={{ scale: 1, opacity: 0.7 }}
              // With reduced motion they only disappear. They're still in the HTML, because the
              // server renders it without knowing what each person prefers.
              animate={{ scale: reduce ? 1 : 2.4, opacity: 0 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 1.8, repeat: Infinity, ease: "easeOut", delay: ring * 0.9 }
              }
            />
          ))
        : null}
      <motion.g
        style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          ...(followsLevel ? { scale: levelScale } : {}),
        }}
        {...(followsLevel ? {} : body)}
      >
        <motion.path
          initial={false}
          animate={{ d: state === "done" ? SPARKLE : DROP }}
          transition={reduce ? { duration: 0 } : springs.drop}
          fill="var(--brand)"
        />
      </motion.g>
    </svg>
  );
}

function bodyMotion(state: LiveDropState) {
  switch (state) {
    case "thinking":
      return {
        animate: { scaleX: [1, 1.18, 0.9, 1.06, 1], scaleY: [1, 0.84, 1.12, 0.96, 1], scale: 1, rotate: 0 },
        transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" as const },
      };
    case "speaking":
      return {
        animate: { scale: [1, 1.22, 1.04, 1.16, 1], scaleX: 1, scaleY: 1, rotate: 0 },
        transition: { duration: 0.9, repeat: Infinity, ease: "easeInOut" as const },
      };
    case "done":
      return {
        animate: { scale: [0.6, 1.15, 1], rotate: [-45, 0], scaleX: 1, scaleY: 1 },
        // Springs take two keyframes only; this pop has three, so it uses a back-out curve.
        transition: { duration: 0.6, ease: [0.34, 1.56, 0.64, 1] as const },
      };
    default:
      // idle and listening: a slow breath
      return {
        animate: { scale: [1, 1.08, 1], scaleX: 1, scaleY: 1, rotate: 0 },
        transition: { duration: 2.8, repeat: Infinity, ease: "easeInOut" as const },
      };
  }
}
