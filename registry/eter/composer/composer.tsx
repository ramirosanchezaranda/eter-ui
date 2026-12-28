"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { ArrowUp, Maximize2, Minimize2, Square } from "lucide-react";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/utils";
import { LiveDrop } from "@/registry/eter/live-drop/live-drop";
import { springs } from "@/registry/eter/springs/springs";

/** The same values as `status` from the AI SDK's useChat. */
export type ComposerStatus = "ready" | "submitted" | "streaming" | "error";

export type ComposerProps = {
  /** The text in the field. */
  value: string;
  /** The person typed something. */
  onValueChange: (value: string) => void;
  /** The person sent it, with the button or with Enter. */
  onSubmit: () => void;
  /** Stops the response. Without it, the stop button doesn't show. */
  onStop?: () => void;
  /** What the model is doing, "ready" by default. */
  status?: ComposerStatus;
  /** What went wrong, for the "error" status. Without it, a general message. */
  error?: string;
  /** What the empty field says, "Ask anything" by default. */
  placeholder?: string;
  /** Accessible name of the text field, "Message" by default. */
  label?: string;
  /** Start in focus mode. */
  defaultExpanded?: boolean;
  className?: string;
};

const MAX_HEIGHT = 240; // px, before the field scrolls (normal mode)
const FOCUS_HEIGHT = 280; // px, minimum height in focus mode
const STRETCH_TO_TOGGLE = 56; // px dragged to switch modes

// Pulling past the edge gets harder the further you go.
const rubberBand = (distance: number) => distance / (1 + Math.abs(distance) / 240);

export function Composer({
  value,
  onValueChange,
  onSubmit,
  onStop,
  status = "ready",
  error = "Something went wrong. Send again to retry.",
  placeholder = "Ask anything",
  label = "Message",
  defaultExpanded = false,
  className,
}: ComposerProps) {
  const reduce = useReducedMotion();
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [expanded, setExpanded] = useState(defaultExpanded);

  const busy = status === "submitted" || status === "streaming";
  const hasText = value.trim().length > 0;
  const showStop = busy && Boolean(onStop);
  const holeOpen = hasText || showStop;

  // Grow with the text, up to a limit.
  useLayoutEffect(() => {
    const element = field.current;
    if (!element) return;
    // Measure the text alone: without the focus-mode minimum, which may still be springing.
    const minHeight = element.style.minHeight;
    element.style.minHeight = "0px";
    element.style.height = "auto";
    const limit = expanded ? window.innerHeight * 0.6 : MAX_HEIGHT;
    element.style.height = `${Math.min(element.scrollHeight, limit)}px`;
    element.style.minHeight = minHeight;
  }, [value, expanded]);

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!hasText || busy) return;
    onSubmit();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends; Shift + Enter, or Enter while composing (IME), adds a line.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    } else if (event.key === "Escape" && expanded) {
      toggleFocus(false);
    }
  }

  // Minimum height = base (0 or focus mode) + stretch (follows the finger, then springs back).
  const base = useMotionValue(defaultExpanded ? FOCUS_HEIGHT : 0);
  const stretch = useMotionValue(0);
  const minHeight = useTransform([base, stretch], ([b, s]: number[]) => b + s);
  // Motion (v15) doesn't render min-height from a motion value, so we write it ourselves.
  useMotionValueEvent(minHeight, "change", (value) => {
    if (field.current) field.current.style.minHeight = `${Math.max(0, value)}px`;
  });
  const drag = useRef<{ y: number } | null>(null);

  function toggleFocus(next: boolean) {
    setExpanded(next);
    animate(base, next ? FOCUS_HEIGHT : 0, reduce ? { duration: 0 } : springs.soft);
  }

  function onGripDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    stretch.stop(); // still springing back from the last pull? The finger wins.
    drag.current = { y: event.clientY };
  }

  function onGripMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    stretch.set(rubberBand(event.clientY - drag.current.y));
  }

  function onGripUp(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    // Interrupted (pointercancel), it goes back to where it was.
    const distance = event.type === "pointerup" ? event.clientY - drag.current.y : 0;
    drag.current = null;
    const next =
      !expanded && distance > STRETCH_TO_TOGGLE ? true : expanded && distance < -STRETCH_TO_TOGGLE ? false : expanded;
    if (next !== expanded) {
      // Swap the base without a jump: the stretch takes the difference, then springs to 0.
      const total = base.get() + stretch.get();
      const nextBase = next ? FOCUS_HEIGHT : 0;
      setExpanded(next);
      base.jump(nextBase); // jump also stops the spring of the expand button, if it's still going
      stretch.set(total - nextBase);
    }
    animate(stretch, 0, reduce ? { duration: 0 } : springs.elastic);
  }

  const spring = reduce ? { duration: 0 } : springs.snappy;

  return (
    <form
      onSubmit={submit}
      className={cn(
        "relative rounded-3xl bg-card shadow-md has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-ring",
        className,
      )}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        ref={field}
        id={id}
        rows={1}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-describedby={status === "error" ? `${id}-error` : undefined}
        style={{ minHeight: defaultExpanded ? FOCUS_HEIGHT : 0 }}
        className="block w-full resize-none bg-transparent px-5 pt-4 pb-1 text-[15px] leading-7 outline-none placeholder:text-muted-foreground focus-visible:outline-none"
      />

      {status === "error" ? (
        <p id={`${id}-error`} role="alert" className="px-5 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-2 px-2 pt-1 pb-2">
        <div className="flex items-center">
          {/* The grip is a shortcut; the expand button next to it does the same. */}
          <div
            aria-hidden
            onPointerDown={onGripDown}
            onPointerMove={onGripMove}
            onPointerUp={onGripUp}
            onPointerCancel={onGripUp}
            className="grid size-10 cursor-ns-resize touch-none place-items-center text-muted-foreground"
          >
            {/* While the model works, the grip makes way for the live drop. */}
            {busy ? (
              <LiveDrop state={status === "submitted" ? "thinking" : "speaking"} className="size-7" />
            ) : (
              <span className="h-1 w-5 rounded-full bg-border" />
            )}
          </div>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => toggleFocus(!expanded)}
            className="grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {expanded ? <Minimize2 aria-hidden className="size-4" /> : <Maximize2 aria-hidden className="size-4" />}
            <span className="sr-only">{expanded ? "Exit focus mode" : "Focus mode"}</span>
          </button>
        </div>

        {/* The hole opens when there's something to send, then the button springs into it. */}
        <div className="relative grid size-12 place-items-center">
          <motion.span
            aria-hidden
            initial={false}
            animate={{ scale: holeOpen ? 1 : 0.4, opacity: holeOpen ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : springs.soft}
            className="absolute inset-0 rounded-full bg-background inset-shadow-well"
          />
          {showStop ? (
            <motion.button
              key="stop"
              type="button"
              onClick={onStop}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: reduce ? 1 : 0.88 }}
              transition={spring}
              className="relative grid size-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm"
            >
              <Square aria-hidden className="size-3.5 fill-current" />
              <span className="sr-only">Stop</span>
            </motion.button>
          ) : (
            <motion.button
              key="send"
              type="submit"
              disabled={!hasText || busy}
              initial={false}
              animate={{ scale: hasText ? 1 : 0.75 }}
              whileTap={hasText ? { scale: reduce ? 1 : 0.88 } : undefined}
              transition={{ ...spring, delay: hasText && !reduce ? 0.05 : 0 }}
              className="relative grid size-10 place-items-center rounded-full bg-brand text-brand-foreground shadow-brand transition-opacity disabled:opacity-40 disabled:shadow-none"
            >
              <ArrowUp aria-hidden className="size-4" />
              <span className="sr-only">Send</span>
            </motion.button>
          )}
        </div>
      </div>
    </form>
  );
}
