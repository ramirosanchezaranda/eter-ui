"use client";

import { motion, useReducedMotion } from "motion/react";
import { sharp } from "@/registry/eter/springs/springs";

/* Each new word fades in from a light blur; the drop waits at the end as the cursor. */
export function StreamedText({ text, cursorId }: { text: string; cursorId: string }) {
  const reduce = useReducedMotion();
  return (
    <>
      {text.split(" ").map((word, index) => (
        <motion.span
          key={index}
          initial={reduce ? false : { opacity: 0, filter: "blur(6px)" }}
          animate={{ opacity: 1, ...sharp }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {index > 0 ? " " : ""}
          {word}
        </motion.span>
      ))}
      <motion.span
        aria-hidden
        layoutId={cursorId}
        style={{ borderRadius: 999 }}
        className="ml-1.5 inline-block size-[0.6em] bg-brand align-middle"
        animate={reduce ? { scale: 1 } : { scale: [1, 1.25, 1] }}
        transition={{
          scale: reduce ? { duration: 0 } : { duration: 0.9, repeat: Infinity, ease: "easeInOut" },
          // Jump to the end of each new word: a gliding cursor lags behind and covers the text.
          layout: { duration: 0 },
        }}
      />
    </>
  );
}
