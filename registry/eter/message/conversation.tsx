"use client";

import { motion, useReducedMotion } from "motion/react";
import { useContext, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { collapse, springs } from "@/registry/eter/springs/springs";
import { ConversationLevel, LEVELS, ORDER, type MessageLevel } from "./levels";
import { usePinch } from "./use-pinch";

export type ConversationProps = {
  /** The messages, and anything else between them. */
  children: ReactNode;
  /** Lets people pinch the whole conversation, and adds a control that does the same. */
  zoomable?: boolean;
  className?: string;
};

/*
 * The list of messages. When it's zoomable, a pinch that lands on two different
 * messages changes them all: from full answers to one line each, and back.
 */
export function Conversation({ children, zoomable = false, className }: ConversationProps) {
  const reduce = useReducedMotion();
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<{ level: MessageLevel; change: number }>({ level: "full", change: 0 });

  const setLevel = (level: MessageLevel) => setZoom({ level, change: zoom.change + 1 });

  function step(direction: -1 | 1) {
    const next = ORDER[ORDER.indexOf(zoom.level) + direction];
    if (next) setLevel(next);
  }

  const scale = usePinch(ref, {
    onPinchIn: () => step(-1),
    onPinchOut: () => step(1),
    // Two fingers on the same answer change that answer, not the conversation.
    accept: (first, second) => {
      const answer = first.closest("[data-zoomable]");
      return !answer || answer !== second.closest("[data-zoomable]");
    },
    enabled: zoomable,
  });

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {zoomable ? (
        <div
          role="group"
          aria-label="Length of every answer"
          className="flex gap-0.5 self-start rounded-full bg-card p-1 shadow-sm"
        >
          {ORDER.map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={zoom.level === level}
              onClick={() => setLevel(level)}
              className={cn(
                "relative isolate h-9 rounded-full px-3.5 text-sm font-medium transition-colors",
                zoom.level === level ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {zoom.level === level ? (
                <motion.span
                  layoutId={`${id}-level`}
                  transition={reduce ? { duration: 0 } : springs.snappy}
                  style={{ borderRadius: 999 }}
                  className="absolute inset-0 -z-10 bg-primary"
                />
              ) : null}
              {LEVELS[level].label}
            </button>
          ))}
        </div>
      ) : null}

      <motion.div
        ref={ref}
        role="log"
        aria-label="Conversation"
        style={{ scale }}
        className={cn("flex flex-col gap-4", zoomable && "touch-pan-y")}
      >
        <ConversationLevel value={zoomable ? zoom : null}>{children}</ConversationLevel>
      </motion.div>

      {zoomable ? (
        <span role="status" className="sr-only">
          {zoom.change > 0 ? `Whole conversation: ${LEVELS[zoom.level].label.toLowerCase()}` : ""}
        </span>
      ) : null}
    </div>
  );
}

export type ConversationDetailProps = {
  /** What folds away in a summary: reasoning, tool calls, sources. */
  children: ReactNode;
  /** Stays in every level: it's waiting for the person, like an approval. */
  keep?: boolean;
  className?: string;
};

/*
 * For what surrounds the answers: reasoning, tool calls, sources. In a zoomable
 * conversation it folds away at the summary level, so only questions and answers
 * are left. Give it padding instead of a gap around it: the padding folds too.
 */
export function ConversationDetail({ children, keep = false, className }: ConversationDetailProps) {
  const reduce = useReducedMotion();
  const folded = useContext(ConversationLevel)?.level === "summary" && !keep;
  return (
    <motion.div
      inert={folded}
      initial={false}
      animate={
        folded
          ? { height: 0, opacity: 0, overflow: "hidden" }
          : // Clipped only while it moves: shadows and gestures need the room outside.
            { height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }
      }
      transition={reduce ? { duration: 0 } : { height: collapse, opacity: { duration: 0.2 } }}
    >
      {/* flow-root keeps children's margins inside, so the fold ends at 0. */}
      <div className={cn("flow-root", className)}>{children}</div>
    </motion.div>
  );
}
