"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { Check } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { reveal, springs } from "@/registry/eter/springs/springs";

export type StepStatus = "done" | "active" | "pending";
export type Step = {
  /** What the step does. Each one has to be different. */
  label: string;
  /** A second line, smaller. */
  detail?: string;
  /** A step that goes from "active" to "done" sends its drop to the next one. */
  status: StepStatus;
};

export type StepsProps = {
  /** The steps, in order. */
  steps: Step[];
  className?: string;
};

const TRAVEL = 0.9; // seconds the drop takes to run down to the next step
const LANDING = TRAVEL * 0.6; // by then the reveal curve has covered 94% of the way

const STATUS_TEXT: Record<StepStatus, string> = { done: "done", active: "in progress", pending: "pending" };

/*
 * An agent's steps on a rail. The rail is a contour line, like the ones in
 * eterCore's logo. When a step completes, its node spills and a drop runs down
 * the line to the next step, filling it with orange on the way.
 */
export function Steps({ steps, className }: StepsProps) {
  return (
    <ol role="list" className={cn("m-0 flex list-none flex-col p-0", className)}>
      {steps.map((step, index) => (
        <StepItem
          key={step.label}
          step={step}
          first={index === 0}
          last={index === steps.length - 1}
          next={steps[index + 1]?.status}
        />
      ))}
    </ol>
  );
}

type StepItemProps = { step: Step; first: boolean; last: boolean; next?: StepStatus };

function StepItem({ step, first, last, next }: StepItemProps) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLLIElement>(null);
  const height = useHeight(ref);
  // Did this step just finish? Then its node spills.
  const previous = useRef(step.status);
  const [justDone, setJustDone] = useState(false);
  useEffect(() => {
    if (previous.current !== "done" && step.status === "done") setJustDone(true);
    previous.current = step.status;
  }, [step.status]);

  const filled = step.status === "done" && next !== undefined && next !== "pending";

  return (
    <li
      ref={ref}
      aria-current={step.status === "active" ? "step" : undefined}
      className="relative m-0 flex gap-3 pb-5 last:pb-0"
    >
      <div className="relative flex w-4 shrink-0 justify-center pt-1">
        {/* A step lights up when the drop lands on it, not when the drop leaves. */}
        <Node
          status={step.status}
          spill={justDone && !reduce}
          delay={step.status === "active" && !first ? LANDING : 0}
        />
        {!last && height > 0 ? <Segment height={height} filled={filled} /> : null}
      </div>
      <div className="flex flex-col gap-0.5">
        <span
          className={cn(
            "text-[15px] leading-6",
            step.status === "active" && "font-medium",
            step.status === "pending" && "text-muted-foreground",
          )}
        >
          {step.label}
          <span className="sr-only"> ({STATUS_TEXT[step.status]})</span>
        </span>
        {step.detail ? <span className="text-sm leading-5 text-muted-foreground">{step.detail}</span> : null}
      </div>
    </li>
  );
}

function Node({ status, spill, delay }: { status: StepStatus; spill: boolean; delay: number }) {
  const reduce = useReducedMotion();
  const color = { duration: 0.2, delay };
  return (
    <span className="relative z-10 grid size-4 place-items-center">
      {spill ? (
        // The spill: a ring of orange that bursts out once.
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full border-2 border-brand"
          initial={{ scale: 1, opacity: 0.8 }}
          animate={{ scale: 2.6, opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      ) : null}
      <motion.span
        aria-hidden
        initial={false}
        animate={{
          scale: status === "active" && !reduce ? [1, 1.18, 1] : 1,
          backgroundColor: status === "pending" ? "var(--card)" : "var(--brand)",
          borderColor: status === "pending" ? "var(--border)" : "var(--brand)",
        }}
        transition={
          reduce
            ? { duration: 0 }
            : {
                scale:
                  status === "active"
                    ? { duration: 2.4, repeat: Infinity, ease: "easeInOut", delay }
                    : springs.snappy,
                backgroundColor: color,
                borderColor: color,
              }
        }
        className="grid size-4 place-items-center rounded-full border-2 text-brand-foreground"
      >
        {status === "done" ? <Check className="size-2.5" strokeWidth={4} /> : null}
      </motion.span>
    </span>
  );
}

/* The contour line from this node down to the next one. */
function Segment({ height, filled }: { height: number; filled: boolean }) {
  const reduce = useReducedMotion();
  const path = useRef<SVGPathElement>(null);
  const progress = useMotionValue(filled ? 1 : 0);
  // An empty line still paints its round cap as a dot, so hide it until it has some length.
  const opacity = useTransform(progress, (value) => (value > 0 ? 1 : 0));
  const [drop, setDrop] = useState<{ x: number; y: number } | null>(null);

  // A gentle wave, like eterCore's contour lines: out to one side, back, and down to the next node.
  const top = 20; // just under this node
  const length = height - top + 4; // reaches the next node's top
  const d = `M8 ${top} C 2 ${top + length * 0.35}, 14 ${top + length * 0.65}, 8 ${top + length}`;

  // Only a change after mounting sends a drop; a step that starts done is just orange.
  const previous = useRef(filled);
  useEffect(() => {
    if (previous.current === filled) return;
    previous.current = filled;
    if (!filled || reduce) {
      progress.set(filled ? 1 : 0);
      return;
    }
    const controls = animate(progress, 1, { ...reveal, duration: TRAVEL });
    return () => controls.complete();
  }, [filled, reduce, progress]);

  // The drop rides the leading edge of the orange.
  useMotionValueEvent(progress, "change", (value) => {
    const element = path.current;
    if (!element || value <= 0 || value >= 1) return setDrop(null);
    const point = element.getPointAtLength(element.getTotalLength() * value);
    setDrop({ x: point.x, y: point.y });
  });

  return (
    <svg
      aria-hidden
      width="16"
      height={height}
      viewBox={`0 0 16 ${height}`}
      // A layer of its own: the traveling drop repaints this narrow strip and not the whole card.
      className="pointer-events-none absolute top-0 left-0 overflow-visible will-change-transform"
    >
      <path d={d} fill="none" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
      <motion.path
        ref={path}
        d={d}
        fill="none"
        stroke="var(--brand)"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ pathLength: progress, opacity }}
      />
      {drop ? <circle cx={drop.x} cy={drop.y} r="4.5" fill="var(--brand)" /> : null}
    </svg>
  );
}

function useHeight(ref: RefObject<HTMLElement | null>) {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return height;
}
