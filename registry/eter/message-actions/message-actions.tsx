"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { Check, Ellipsis, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { neckPath } from "@/registry/eter/neck/neck";
import { collapse, springs } from "@/registry/eter/springs/springs";

export type MessageAction = {
  /** Its name, for the tooltip and for screen readers. */
  label: string;
  /** An icon from lucide-react. */
  icon: LucideIcon;
  /** What it does. */
  onSelect: () => void;
  /** Announced after it runs, with a check in place of the icon, e.g. "Copied". */
  done?: string;
};

export type MessageActionsProps = {
  /** One drop for each. */
  actions: MessageAction[];
  /** Start with the drops already split. */
  defaultOpen?: boolean;
  className?: string;
};

const RADIUS = 18; // px, every drop
const STEP = 44; // px from one drop to the next, once they have split
const BREAKS_AT = 42; // px: a bit less than STEP, so at rest there's no neck between them

/*
 * What you can do with an answer. One drop that splits into several, like
 * something liquid, and gathers back into one.
 */
export function MessageActions({ actions, defaultOpen = false, className }: MessageActionsProps) {
  const reduce = useReducedMotion() ?? false;
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [justDone, setJustDone] = useState<MessageAction>();

  // One spring moves them all: it's the distance between each drop and the one before it.
  const gap = useMotionValue(defaultOpen ? STEP : 0);

  function change(next: boolean) {
    setOpen(next);
    // Splitting bounces. Gathering doesn't: past 0 the drops would come out on the other side.
    animate(gap, next ? STEP : 0, reduce ? { duration: 0 } : next ? springs.drop : collapse);
  }

  useEffect(() => {
    if (!justDone) return;
    const timeout = setTimeout(() => setJustDone(undefined), 1600);
    return () => clearTimeout(timeout);
  }, [justDone]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    change(false);
    toggle.current?.focus(); // the actions are about to become unreachable
  }

  return (
    <div onKeyDown={onKeyDown} className={cn("relative h-9", className)}>
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        onClick={() => change(!open)}
        className="relative z-10 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"
      >
        <motion.span
          animate={{ rotate: open ? 90 : 0 }}
          transition={reduce ? { duration: 0 } : springs.snappy}
        >
          {open ? <X aria-hidden className="size-4" /> : <Ellipsis aria-hidden className="size-4" />}
        </motion.span>
        <span className="sr-only">Message actions</span>
      </button>

      {/* Closed, the drops are behind the button and can't be reached. */}
      <ul role="list" inert={!open} className="absolute top-0 left-0 isolate m-0 list-none p-0">
        {actions.map((action, index) => (
          <ActionDrop
            key={action.label}
            action={action}
            index={index}
            gap={gap}
            done={justDone?.label === action.label}
            onSelect={() => {
              action.onSelect();
              if (action.done) setJustDone(action);
            }}
          />
        ))}
      </ul>

      <span role="status" className="sr-only">
        {justDone?.done}
      </span>
    </div>
  );
}

type ActionDropProps = {
  action: MessageAction;
  index: number;
  gap: MotionValue<number>;
  done: boolean;
  onSelect: () => void;
};

function ActionDrop({ action, index, gap, done, onSelect }: ActionDropProps) {
  const x = useTransform(gap, (value) => value * (index + 1));
  // From this drop back to the one before it.
  const neck = useTransform(gap, (value) => neckPath(-value, 0, { radius: RADIUS, breaksAt: BREAKS_AT }));
  const iconOpacity = useTransform(gap, [STEP * 0.6, STEP], [0, 1]);
  const Icon = done ? Check : action.icon;

  return (
    // The first drops go on top, so the neck of the next one never covers an icon.
    <motion.li style={{ x, zIndex: -index }} className="absolute top-0 left-0 m-0">
      <svg
        aria-hidden
        className="pointer-events-none absolute size-px overflow-visible fill-primary"
        style={{ top: RADIUS, left: RADIUS }}
      >
        <motion.path d={neck} />
      </svg>
      <button
        type="button"
        title={action.label}
        aria-label={action.label}
        onClick={onSelect}
        className="relative grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"
      >
        <motion.span style={{ opacity: iconOpacity }}>
          <Icon aria-hidden className={cn("size-4", done && "text-brand")} />
        </motion.span>
      </button>
    </motion.li>
  );
}
