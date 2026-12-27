"use client";

import {
  animate,
  motion,
  useDragControls,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { ArrowRight, Check, X } from "lucide-react";
import { createContext, useContext, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LiveDrop } from "@/registry/eter/live-drop/live-drop";
import { Notched } from "@/registry/eter/notched/notched";
import { SilverShimmer } from "@/registry/eter/silver-shimmer/silver-shimmer";
import { collapse, sharp, springs } from "@/registry/eter/springs/springs";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type ApprovalCardProps = {
  /** What the agent wants to do, e.g. "Send the email to Dana". */
  title: string;
  description?: string;
  /** The exact values the agent will use, e.g. the input of the tool call. */
  details?: Record<string, string>;
  /** Anything else worth seeing before deciding: a diff, a preview. */
  children?: ReactNode;
  /** Controlled status. Leave it out to let the card keep its own. */
  status?: ApprovalStatus;
  onApprove?: () => void;
  onReject?: () => void;
  className?: string;
};

const LABEL: Record<ApprovalStatus, string> = {
  pending: "Approval needed",
  approved: "Approved",
  rejected: "Rejected",
};

const SWIPE_TO_REJECT = 110; // px, in a queue
const FLICK_SPEED = 500; // px per second

/* Set by <ApprovalQueue>: the card can be swiped away, and the queue announces what was decided. */
export const QueueContext = createContext<((announcement: string) => void) | null>(null);

/*
 * Asks a person before an agent does something. While it waits, the notch holds
 * an empty ring. Slide the drop to approve: it flies into the notch, fills the
 * ring and turns into eterCore's sparkle. The buttons below do the same without
 * the gesture.
 */
export function ApprovalCard({
  title,
  description,
  details,
  children,
  status: controlledStatus,
  onApprove,
  onReject,
  className,
}: ApprovalCardProps) {
  const reduce = useReducedMotion() ?? false;
  const id = useId();
  const announceInQueue = useContext(QueueContext);
  const queued = announceInQueue !== null;

  const [decision, setDecision] = useState<ApprovalStatus>();
  // A card on its way out of a queue shows what was decided, even if its props stayed behind.
  const isPresent = useIsPresent();
  const status = (isPresent ? controlledStatus : undefined) ?? decision ?? "pending";
  const pending = status === "pending";

  function decide(next: "approved" | "rejected") {
    if (!pending) return;
    setDecision(next);
    announceInQueue?.(`${LABEL[next]}: ${title}`);
    if (next === "approved") onApprove?.();
    else onReject?.();
  }

  // In a queue, the card follows the finger to the left. Dragging starts by hand, so the
  // slider inside can keep its own gesture.
  const controls = useDragControls();
  const swipe = useMotionValue(0);
  const tilt = useTransform(swipe, (value) => value / 24);
  const rejectHint = useTransform(swipe, [-SWIPE_TO_REJECT, -24], [1, 0]);

  return (
    // On its way out it stays on top of the next card.
    <div className={cn("relative isolate", !isPresent && "z-10", className)}>
      {queued && isPresent ? (
        <motion.span
          aria-hidden
          style={{ opacity: rejectHint }}
          className="absolute inset-y-0 right-3 my-auto flex h-10 items-center gap-1.5 rounded-full bg-destructive/10 px-4 text-sm font-medium text-[color-mix(in_oklab,var(--destructive)_75%,black)]"
        >
          <X className="size-4" /> Reject
        </motion.span>
      ) : null}

      <motion.div
        // In a queue it was already there, behind the one that just left: it only steps forward.
        initial={
          queued ? { y: 10, scale: 0.95 } : { opacity: 0, y: 16, scale: 0.96, filter: "blur(8px)" }
        }
        animate={{ opacity: 1, y: 0, scale: 1, ...(queued ? null : sharp) }}
        exit={
          reduce
            ? { opacity: 0, transition: { duration: 0 } }
            : status === "rejected"
              ? { opacity: 0, x: -420, transition: { ...springs.soft, opacity: { duration: 0.25 } } }
              : // Approved: wait for the drop to land in the notch, then leave.
                { opacity: 0, y: -24, transition: { duration: 0.2, delay: 0.6 } }
        }
        transition={reduce ? { duration: 0 } : { ...springs.snappy, filter: { duration: 0.3 } }}
        style={{ x: swipe, rotate: tilt }}
        drag={queued && pending ? "x" : false}
        dragControls={controls}
        dragListener={false}
        onPointerDown={(event) => controls.start(event)}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 1, right: 0.08 }}
        dragTransition={{ bounceStiffness: 380, bounceDamping: 18 }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -SWIPE_TO_REJECT || info.velocity.x < -FLICK_SPEED) decide("rejected");
        }}
        className={cn(queued && "touch-pan-y select-none")}
      >
        <Notched
          role="group"
          aria-labelledby={`${id}-title`}
          tabIndex={-1}
          className="rounded-3xl px-5 pt-4 pb-5 [--notch-n:48px] [--notch-r:20px]"
        >
          <div aria-hidden className="absolute top-1 right-1 grid size-10 place-items-center">
            {pending ? <span className="size-4 rounded-full border-2 border-muted-foreground/30" /> : null}
            {status === "approved" ? <LandingDrop id={id} reduce={reduce} /> : null}
            {status === "rejected" ? (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={reduce ? { duration: 0 } : springs.snappy}
                className="text-muted-foreground"
              >
                <X className="size-5" />
              </motion.span>
            ) : null}
          </div>

          {/* Tall enough to clear the notch, so the text below can use the full width. */}
          <p className="m-0 flex h-7 items-start font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
            {LABEL[status]}
          </p>
          <p
            id={`${id}-title`}
            className={cn(
              "m-0 text-base leading-6 font-semibold",
              status === "rejected" && "text-muted-foreground line-through",
            )}
          >
            {title}
          </p>
          {description ? <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">{description}</p> : null}

          {details ? (
            <dl className="m-0 mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 rounded-2xl bg-muted px-4 py-3 text-sm">
              {Object.entries(details).map(([name, value]) => (
                <div key={name} className="col-span-2 grid grid-cols-subgrid">
                  <dt className="text-muted-foreground">{name}</dt>
                  <dd className="m-0 [overflow-wrap:anywhere]">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {children ? <div className="mt-3">{children}</div> : null}

          {/* Once decided, the controls can't be reached, and they fold away. In a queue the
              whole card leaves, so it keeps its size and covers the next one until then. */}
          <motion.div
            inert={!pending}
            initial={false}
            animate={{ height: pending || queued ? "auto" : 0, opacity: pending || queued ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : { height: collapse, opacity: { duration: 0.2 } }}
            // The side padding leaves room for focus rings, which overflow-hidden would cut.
            className="-mx-1 -mb-1 overflow-hidden px-1 pb-1"
          >
            <SlideToApprove id={id} pending={pending} reduce={reduce} onApprove={() => decide("approved")} />
            <div className="mt-2 flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => decide("approved")}
                className="h-10 rounded-full bg-secondary px-3 text-sm font-medium transition-colors hover:bg-border"
              >
                Approve without sliding
              </button>
              <button
                type="button"
                onClick={() => decide("rejected")}
                className="h-10 rounded-full px-3 text-sm font-medium text-[color-mix(in_oklab,var(--destructive)_75%,black)] transition-colors hover:bg-destructive/10"
              >
                Reject
              </button>
            </div>
          </motion.div>
        </Notched>
      </motion.div>

      {queued ? null : (
        <span role="status" className="sr-only">
          {pending ? "" : `${LABEL[status]}: ${title}`}
        </span>
      )}
    </div>
  );
}

const DROP = 44; // px, the drop at rest
const GAP = 6; // px between the drop and the edge of the track
const APPROVE_AT = 0.8; // how much of the track counts as a yes

type SlideProps = { id: string; pending: boolean; reduce: boolean; onApprove: () => void };

/*
 * The drop stretches from where it rests to the finger, like something liquid.
 * Let go past 80% and it's approved; before that, it springs back.
 * It's a shortcut for pointers: keyboards and screen readers use the buttons.
 */
function SlideToApprove({ id, pending, reduce, onApprove }: SlideProps) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; travel: number } | null>(null);
  const [ready, setReady] = useState(false);

  const pulled = useMotionValue(0);
  // Below 0 the spring is overshooting: the drop squashes a little instead of vanishing.
  const width = useTransform(pulled, (value) => DROP + (value < 0 ? value / 5 : value));
  const hint = useTransform(pulled, [0, 100], [1, 0]);

  function onPointerDown(event: PointerEvent<HTMLSpanElement>) {
    event.stopPropagation(); // in a queue, the card would start a swipe too
    if (!track.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pulled.stop(); // still springing back from the last try? The finger wins.
    start.current = { x: event.clientX, travel: track.current.clientWidth - DROP - GAP * 2 };
  }

  function onPointerMove(event: PointerEvent<HTMLSpanElement>) {
    if (!start.current) return;
    const { x, travel } = start.current;
    const distance = Math.min(Math.max(event.clientX - x, 0), travel);
    pulled.set(distance);
    setReady(distance >= travel * APPROVE_AT);
  }

  function onPointerUp() {
    if (!start.current) return;
    start.current = null;
    if (ready) onApprove();
    else animate(pulled, 0, reduce ? { duration: 0 } : springs.elastic);
  }

  return (
    <div ref={track} aria-hidden className="relative mt-4 h-14 rounded-full bg-primary text-sm shadow-sm">
      {pending ? (
        <motion.span style={{ opacity: hint }} className="absolute inset-0 grid place-items-center pl-8 font-medium">
          <SilverShimmer tone="light">Slide to approve</SilverShimmer>
        </motion.span>
      ) : null}
      {/* Where the drop has to get to. */}
      <span className="absolute top-1.5 right-1.5 size-11 rounded-full inset-ring inset-ring-white/20" />
      {pending ? (
        <motion.span
          layoutId={`${id}-drop`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ width }}
          // Not in style: next to a motion value its order can change between server and browser.
          initial={{ borderRadius: 999 }}
          className="absolute top-1.5 left-1.5 flex h-11 cursor-grab touch-none items-center justify-end bg-brand text-brand-foreground active:cursor-grabbing"
        >
          <span className="grid size-11 shrink-0 place-items-center">
            {ready ? <Check className="size-5" /> : <ArrowRight className="size-5" />}
          </span>
        </motion.span>
      ) : null}
    </div>
  );
}

/* The same drop, now in the notch: it flies here from the track and becomes the sparkle. */
function LandingDrop({ id, reduce }: { id: string; reduce: boolean }) {
  const [landed, setLanded] = useState(false);

  return landed || reduce ? (
    <LiveDrop state="done" className="size-10" />
  ) : (
    <motion.span
      layoutId={`${id}-drop`}
      transition={{ layout: springs.soft }}
      onLayoutAnimationComplete={() => setLanded(true)}
      style={{ borderRadius: 999 }}
      className="size-4 bg-brand"
    />
  );
}
