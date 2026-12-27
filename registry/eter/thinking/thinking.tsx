"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { LiveDrop } from "@/registry/eter/live-drop/live-drop";
import { Notched } from "@/registry/eter/notched/notched";
import { RollingNumber } from "@/registry/eter/rolling-number/rolling-number";
import { SilverShimmer } from "@/registry/eter/silver-shimmer/silver-shimmer";
import { collapse, sharp, springs } from "@/registry/eter/springs/springs";

export type ThinkingProps = {
  /** While it's "thinking" the thoughts float by; when it's "done" they fold into one line. */
  status: "thinking" | "done";
  /** The reasoning so far, one entry per thought. The last one is the newest. */
  thoughts: string[];
  /** Seconds spent thinking. Without it, the component counts on its own. */
  duration?: number;
  /** Once it's done, start with the reasoning open. */
  defaultOpen?: boolean;
  className?: string;
};

const TRAIL = 3; // thoughts visible while thinking; older ones have floated away
const PULL_TO_TOGGLE = 40; // px

export function Thinking({ status, thoughts, duration, defaultOpen = false, className }: ThinkingProps) {
  const reduce = useReducedMotion() ?? false;
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const seconds = useSeconds(status === "thinking", duration);
  const thinking = status === "thinking";
  const pulled = useRef(false);

  const trail = thoughts.slice(-TRAIL);

  return (
    <Notched
      role="group"
      aria-label="Reasoning"
      className={cn("rounded-3xl px-5 pt-3 pb-3 [--notch-n:44px] [--notch-r:16px]", className)}
    >
      {/* The drop lives in the notch: thinking while it works, eterCore's sparkle when done. */}
      <div className="absolute top-0.5 right-0.5 grid size-10 place-items-center">
        <LiveDrop state={thinking ? "thinking" : "done"} className="size-10" />
      </div>

      {thinking ? (
        <p className="m-0 flex h-8 items-center gap-2 pr-12 text-[15px] font-medium">
          <SilverShimmer>Thinking</SilverShimmer>
          <span className="font-mono text-xs text-muted-foreground">
            <RollingNumber value={seconds} />s
          </span>
        </p>
      ) : (
        <motion.button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-thoughts`}
          onClick={() => {
            if (pulled.current) {
              pulled.current = false; // this click ends a pull, which already toggled
              return;
            }
            setOpen((value) => !value);
          }}
          // Pull the line down to open it, up to close it.
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={reduce ? 0 : 0.35} // the pull still works, the line just doesn't follow
          dragSnapToOrigin
          onDragEnd={(event, info) => {
            if (event.type !== "pointerup") return; // interrupted: nobody let go
            if (info.offset.y > PULL_TO_TOGGLE && !open) {
              pulled.current = true;
              setOpen(true);
            } else if (info.offset.y < -PULL_TO_TOGGLE && open) {
              pulled.current = true;
              setOpen(false);
            }
          }}
          className="flex h-8 touch-pan-x items-center gap-2 rounded-full pr-12 text-left text-[15px] font-medium"
        >
          <span>
            Thought for <RollingNumber value={seconds} />s
          </span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={reduce ? { duration: 0 } : springs.snappy}>
            <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
          </motion.span>
        </motion.button>
      )}

      {/* While thinking: the trail. Newest sharp; older ones rise, shrink and blur away. */}
      <AnimatePresence initial={false}>
        {thinking ? (
          <motion.ol
            key="trail"
            aria-hidden
            initial={false}
            exit={
              reduce
                ? { opacity: 0, height: 0 }
                : // Folding into the notch: it shrinks towards the drop, just above its corner. Never
                  // past the card's edge: on a phone that would make the page wider than the screen.
                  { opacity: 0, height: 0, scale: 0.3, y: -40, filter: "blur(6px)" }
            }
            transition={reduce ? { duration: 0 } : { ...springs.soft, height: collapse, opacity: { duration: 0.35 } }}
            style={{ transformOrigin: "top right" }}
            className="m-0 mt-2 flex list-none flex-col gap-1.5 overflow-hidden p-0 [mask-image:linear-gradient(to_bottom,transparent,rgb(0_0_0/0.35)_30%,black_70%)]"
          >
            <AnimatePresence initial={false} mode="popLayout">
              {trail.map((thought, index) => {
                const age = trail.length - 1 - index; // 0 = newest
                return (
                  <motion.li
                    key={thoughts.length - age}
                    layout={!reduce}
                    initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                    // Older thoughts step back with scale and blur; the list's mask fades them out.
                    // Their text keeps its color: the full reasoning is readable once it's done.
                    animate={{
                      opacity: 1,
                      scale: 1 - age * 0.03,
                      y: 0,
                      ...(age === 0 ? sharp : { filter: `blur(${age * 1.5}px)` }),
                    }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14, filter: "blur(6px)" }}
                    transition={reduce ? { duration: 0 } : springs.soft}
                    style={{ transformOrigin: "left center" }}
                    className="m-0 text-sm leading-6 text-muted-foreground"
                  >
                    {thought}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ol>
        ) : null}
      </AnimatePresence>

      {/* When done: the full reasoning, behind the "Thought for" line. */}
      <motion.div
        id={`${id}-thoughts`}
        hidden={thinking}
        initial={false}
        animate={{ height: open && !thinking ? "auto" : 0, opacity: open && !thinking ? 1 : 0 }}
        transition={reduce ? { duration: 0 } : { ...springs.soft, height: collapse }}
        className="overflow-hidden"
      >
        <ol className="m-0 mt-2 flex list-none flex-col gap-2 border-l-2 border-border p-0 pl-4" role="list">
          {thoughts.map((thought, index) => (
            <li key={index} className="m-0 text-sm leading-6 text-muted-foreground">
              {thought}
            </li>
          ))}
        </ol>
      </motion.div>

      <span role="status" className="sr-only">
        {thinking ? "Thinking" : `Thought for ${seconds} seconds`}
      </span>
    </Notched>
  );
}

/* Seconds since thinking started, unless the caller knows the duration. */
function useSeconds(running: boolean, duration?: number) {
  const [counted, setCounted] = useState(0);
  useEffect(() => {
    if (!running || duration !== undefined) return;
    const interval = setInterval(() => setCounted((value) => value + 1), 1000);
    return () => clearInterval(interval);
  }, [running, duration]);
  return duration ?? counted;
}
