"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Transition } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { sharp, springs } from "@/registry/eter/springs/springs";

const instant: Transition = { duration: 0 };

/*
 * Enters with a spring pop and a short blur (max 8px, only while it moves).
 * `large` leaves the blur out: over something as big as the screen it drops frames.
 * With reduced motion it appears at once.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  large = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  large?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      // isolate: each block paints over the shadow of the one before it, not under it.
      className={cn("isolate", className)}
      initial={{ opacity: 0, y: 16, scale: 0.97, filter: large ? "none" : "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, scale: 1, ...(large ? null : sharp) }}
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
      animate={{ opacity: 1, y: 0, ...sharp }}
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
  const props = {
    className,
    transition: springs.snappy,
    // Set even with reduced motion: Motion adds a tabindex for them, and the first render in the
    // browser has to match the HTML from the server.
    whileHover: { scale: reduce ? 1 : 1.06 },
    whileTap: { scale: reduce ? 1 : 0.92 },
  };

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
