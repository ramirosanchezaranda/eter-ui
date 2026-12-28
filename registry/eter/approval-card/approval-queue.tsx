"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Children, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { springs } from "@/registry/eter/springs/springs";
import { QueueContext } from "./approval-card";

export type ApprovalQueueProps = {
  /** The cards. The first one is in front; take it out of the list when it's decided. */
  children: ReactNode;
  className?: string;
};

/*
 * Several approvals, one at a time. The first child is in front; take it out of
 * the list when it's decided and the next one comes forward.
 * Swiping the front card to the left rejects it, like its Reject button.
 */
export function ApprovalQueue({ children, className }: ApprovalQueueProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState("");
  const cards = Children.toArray(children) as ReactElement[];
  const front = cards[0];
  const behind = Math.min(cards.length - 1, 2);

  const hadFocus = useRef(false);
  function announce(text: string) {
    setAnnouncement(text);
    // Read it now: a moment later the card's buttons go inert and lose the focus.
    hadFocus.current = ref.current?.contains(document.activeElement) ?? false;
  }

  // If the card that leaves had the focus, the next one takes it.
  useLayoutEffect(() => {
    if (!hadFocus.current) return;
    hadFocus.current = false;
    // The card that leaves is still in the page, before the new one.
    const inPage = ref.current?.querySelectorAll<HTMLElement>("[data-front] [role=group]");
    inPage?.[inPage.length - 1]?.focus();
  }, [front?.key]);

  return (
    <div ref={ref} role="group" aria-label="Waiting for your approval" className={cn("flex flex-col gap-2", className)}>
      <div className="relative isolate" style={{ marginBottom: behind * 10 }}>
        {/* The cards behind are only edges: one card at a time asks for attention. */}
        {Array.from({ length: behind }, (_, index) => (
          <motion.span
            key={index}
            aria-hidden
            initial={false}
            animate={{ y: (index + 1) * 10, scale: 1 - (index + 1) * 0.05 }}
            transition={reduce ? { duration: 0 } : springs.soft}
            style={{ zIndex: -1 - index, originY: 1 }}
            className="absolute inset-x-0 bottom-0 h-16 rounded-3xl bg-card shadow-sm"
          />
        ))}
        <QueueContext value={announce}>
          <AnimatePresence mode="popLayout" initial={false}>
            {front ? (
              <div key={front.key} data-front>
                {front}
              </div>
            ) : null}
          </AnimatePresence>
        </QueueContext>
      </div>
      {behind > 0 ? (
        <p className="m-0 text-center font-mono text-xs text-muted-foreground">{cards.length - 1} more waiting</p>
      ) : null}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
