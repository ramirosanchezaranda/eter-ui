"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check, TriangleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LiveDrop } from "@/registry/eter/live-drop/live-drop";
import { SilverShimmer } from "@/registry/eter/silver-shimmer/silver-shimmer";
import { reveal, springs } from "@/registry/eter/springs/springs";

export type ToolCallStatus = "running" | "done" | "error";

export type ToolCallProps = {
  /** A pill while it's "running", a card when it's "done", and a shake if there's an "error". */
  status: ToolCallStatus;
  /** What the tool is doing, e.g. "Searching the web". */
  label: string;
  /** One line when it's done, e.g. "Found 3 sources". */
  summary?: string;
  /** Why it failed. */
  error?: string;
  /** The result, shown in the card once the call is done. */
  children?: ReactNode;
  className?: string;
};

/*
 * A tool call starts as a pill and stretches into a card when the results arrive.
 * The result is uncovered with eterCore's reveal wipe. If the call fails, it shakes.
 */
export function ToolCall({ status, label, summary, error, children, className }: ToolCallProps) {
  const reduce = useReducedMotion() ?? false;
  const card = status === "done" && Boolean(children);
  // A call that was already done when it mounted, like in a saved chat, has nothing to uncover.
  const [sawItRun] = useState(status === "running");
  // A failure with an explanation needs two lines: card corners, not a pill.
  const rounded = card || (status === "error" && Boolean(error)) ? 20 : 999;
  const announcement =
    status === "running" ? label : status === "done" ? summary ?? `${label}: done` : `${label} failed`;

  return (
    <motion.div
      layout={!reduce}
      role="group"
      aria-label={label}
      initial={false}
      animate={{
        borderRadius: rounded,
        // The shake: a short no, only when it fails.
        x: status === "error" && !reduce ? [0, -7, 6, -4, 3, 0] : 0,
      }}
      transition={
        reduce
          ? { duration: 0 }
          : { layout: springs.soft, borderRadius: springs.soft, x: { duration: 0.45, ease: "easeOut" } }
      }
      // isolate: the call paints over the shadow of the card above it, not under it.
      className={cn(
        "isolate flex flex-col overflow-hidden shadow-sm",
        card ? "w-full bg-card" : "w-fit",
        // The red moves towards the text color, dark or light, to read on its own tint: 5.5:1 or more.
        status === "error"
          ? "bg-destructive/10 text-[color-mix(in_oklab,var(--destructive)_75%,var(--foreground))]"
          : "bg-card",
        className,
      )}
    >
      <motion.div layout={reduce ? false : "position"} className="flex items-center gap-2 px-3.5 py-2 text-sm">
        <span className="grid size-5 shrink-0 place-items-center">
          {status === "running" ? <LiveDrop state="thinking" className="size-5" /> : null}
          {status === "done" ? (
            <span className="grid size-4 place-items-center rounded-full bg-brand text-brand-foreground">
              <Check aria-hidden className="size-2.5" strokeWidth={4} />
            </span>
          ) : null}
          {status === "error" ? <TriangleAlert aria-hidden className="size-4" /> : null}
        </span>
        {status === "running" ? (
          <SilverShimmer className="font-medium">{label}…</SilverShimmer>
        ) : (
          <span className="font-medium">{status === "error" ? `${label} failed` : summary ?? label}</span>
        )}
      </motion.div>

      {status === "error" && error ? <p className="m-0 px-3.5 pb-2.5 text-sm">{error}</p> : null}

      {card ? (
        <div className="relative border-t border-border px-3.5 py-3">
          {children}
          {/* eterCore's reveal: a cover that shrinks away to the right. */}
          {sawItRun ? (
            <motion.span
              aria-hidden
              className="absolute inset-0 bg-card"
              style={{ transformOrigin: "100% 50%" }}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={reduce ? { duration: 0 } : { ...reveal, delay: 0.15 }}
            />
          ) : null}
        </div>
      ) : null}

      <span role="status" className="sr-only">
        {announcement}
      </span>
    </motion.div>
  );
}
