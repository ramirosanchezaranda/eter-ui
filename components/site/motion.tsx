"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Transition } from "motion/react";
import type { ReactNode } from "react";

// The four presets from Principles → Motion.
export const springs = {
  snappy: { type: "spring", stiffness: 420, damping: 20 },
  elastic: { type: "spring", stiffness: 380, damping: 18 },
  drop: { type: "spring", stiffness: 260, damping: 11 },
  soft: { type: "spring", stiffness: 300, damping: 24 },
} satisfies Record<string, Transition>;

const instant: Transition = { duration: 0 };

/*
 * Enters with a spring pop and a short blur (max 8px, only while it moves).
 * With reduced motion it appears at once.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16, scale: 0.97, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={
        reduce
          ? instant
          : {
              ...springs.soft,
              delay,
              opacity: { duration: 0.3, delay },
              filter: { duration: 0.35, delay },
            }
      }
    >
      {children}
    </motion.div>
  );
}

/* Words arrive one by one from a light blur, like text streamed from a model. */
export function StreamedWords({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");

  return words.map((word, index) => (
    <motion.span
      key={`${word}-${index}`}
      className="inline-block"
      initial={{ opacity: 0, y: 8, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={reduce ? instant : { duration: 0.45, ease: "easeOut", delay: 0.15 + index * 0.07 }}
    >
      {word}
      {index < words.length - 1 ? "\u00a0" : null}
    </motion.span>
  ));
}

const MotionLink = motion.create(Link);

/* A link that presses in and springs back. */
export function PressLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  const press = reduce ? {} : { whileHover: { scale: 1.06 }, whileTap: { scale: 0.92 } };
  const props = { className, transition: springs.snappy, ...press };

  return href.startsWith("/") ? (
    <MotionLink href={href} {...props}>
      {children}
    </MotionLink>
  ) : (
    <motion.a href={href} {...props}>
      {children}
    </motion.a>
  );
}
