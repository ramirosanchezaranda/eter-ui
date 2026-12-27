"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useContext, useId, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { Notched } from "@/registry/eter/notched/notched";
import { sharp, springs } from "@/registry/eter/springs/springs";
import { AnimatedHeight } from "./animated-height";
import { ConversationLevel, LEVELS, ORDER, type MessageLevel } from "./levels";
import { StreamedText } from "./streamed-text";
import { usePinch } from "./use-pinch";

export type { MessageLevel } from "./levels";

export type MessageProps = {
  /** Who wrote it. */
  role: "user" | "assistant";
  /** The full text of the message. */
  children: string;
  /** A short version, written by the model together with the answer. While it's on its way, pass "". */
  summary?: string;
  /** The answer as a list of steps. */
  details?: string[];
  /** Controlled level. Leave it out to let the message keep its own. */
  level?: MessageLevel;
  /** The level it starts on, "full" by default. */
  defaultLevel?: MessageLevel;
  /** The person switched the level, with a pinch, the button or the keyboard. */
  onLevelChange?: (level: MessageLevel) => void;
  /** True while the text is still arriving. */
  streaming?: boolean;
  className?: string;
};

export function Message(props: MessageProps) {
  return props.role === "user" ? <UserMessage {...props} /> : <AssistantMessage {...props} />;
}

function UserMessage({ children, className }: MessageProps) {
  const reduce = useReducedMotion();
  // Seen from afar, a question is one line too.
  const short = useContext(ConversationLevel)?.level === "summary";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reduce ? { duration: 0 } : springs.snappy}
      className={cn(
        "isolate max-w-[80%] self-end rounded-3xl rounded-br-lg bg-primary px-5 py-3 text-[15px] leading-6 text-primary-foreground shadow-sm",
        className,
      )}
    >
      <p className={cn("m-0", short ? "truncate" : "whitespace-pre-wrap")}>{children}</p>
    </motion.div>
  );
}

function AssistantMessage({
  children,
  summary,
  details,
  level: controlledLevel,
  defaultLevel = "full",
  onLevelChange,
  streaming = false,
  className,
}: MessageProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  // The drop is the cursor while text streams, then flies into the notch and becomes the button.
  const dropId = useId();
  const [ownLevel, setOwnLevel] = useState<MessageLevel>(defaultLevel);
  const [announcement, setAnnouncement] = useState("");

  // When the whole conversation changes level this message follows, and it can still go its own way after.
  const conversation = useContext(ConversationLevel);
  const [followed, setFollowed] = useState(conversation?.change);
  // True if its last change came from the conversation: then it takes its new shape at once.
  const [together, setTogether] = useState(false);
  if (conversation && conversation.change !== followed) {
    setFollowed(conversation.change);
    setOwnLevel(conversation.level);
    setTogether(true);
  }

  // Only the levels this message has content for.
  const available = ORDER.filter(
    (item) => item === "full" || (item === "steps" ? Boolean(details?.length) : Boolean(summary)),
  );
  const wanted = controlledLevel ?? ownLevel;
  const level = available.includes(wanted) ? wanted : "full";
  const hasLevels = available.length > 1;
  // A summary on its way ("") already has a notch waiting, so the card doesn't change when it lands.
  const notched = hasLevels || summary !== undefined;
  // While the text streams, the levels exist but stay locked until the answer is complete.
  const canZoom = hasLevels && !streaming;

  function changeLevel(next: MessageLevel) {
    if (next === level) return;
    if (controlledLevel === undefined) setOwnLevel(next);
    setTogether(false);
    onLevelChange?.(next);
    setAnnouncement(`Showing ${LEVELS[next].label.toLowerCase()}`);
  }

  function step(direction: -1 | 1) {
    const index = available.indexOf(level) + direction;
    if (index >= 0 && index < available.length) changeLevel(available[index]);
  }

  const pinchStyle = usePinch(ref, { onPinchIn: () => step(-1), onPinchOut: () => step(1), enabled: canZoom });

  function onKeyDown(event: KeyboardEvent) {
    if (!canZoom || event.target !== event.currentTarget) return;
    const byNumber = ORDER[Number(event.key) - 1];
    if (byNumber && available.includes(byNumber)) changeLevel(byNumber);
    else if (event.key === "-") step(-1);
    else if (event.key === "+" || event.key === "=") step(1);
    else return;
    event.preventDefault();
  }

  const next = available[(available.indexOf(level) + 1) % available.length];
  const Icon = LEVELS[level].icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, ...sharp }}
      transition={reduce ? { duration: 0 } : { ...springs.snappy, filter: { duration: 0.3 } }}
      style={pinchStyle}
      // isolate: a message paints over the shadow of the one before it, not under it.
      // With levels it keeps its width. If it followed the text, the button would move away from
      // the pointer at each one.
      className={cn("isolate max-w-[92%] self-start", notched && "w-full", className)}
    >
      <Surface
        notched={notched}
        ref={ref}
        aria-label={canZoom ? `Assistant message, ${LEVELS[level].label.toLowerCase()}` : "Assistant message"}
        aria-busy={streaming || undefined}
        data-zoomable={canZoom || undefined}
        tabIndex={canZoom ? 0 : undefined}
        onKeyDown={onKeyDown}
        className={cn("rounded-3xl px-5 pt-4 pb-5", canZoom && "touch-pan-y")}
      >
        {notched ? (
          <>
            {/* While streaming the notch is empty: the drop is at the end of the text. */}
            {canZoom ? (
              <motion.button
                type="button"
                onClick={() => changeLevel(next)}
                whileTap={{ scale: reduce ? 1 : 0.88 }}
                transition={springs.snappy}
                className="absolute top-1 right-1 grid size-10 place-items-center text-brand-foreground"
              >
                <motion.span
                  layoutId={dropId}
                  // The flight from the cursor into the notch: firm, so it doesn't overshoot onto other messages.
                  transition={{ layout: reduce ? { duration: 0 } : springs.soft }}
                  style={{ borderRadius: 999 }}
                  className="absolute inset-0 bg-brand shadow-brand"
                />
                <motion.span
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={reduce ? { duration: 0 } : { ...springs.snappy, delay: 0.3 }}
                  className="relative"
                >
                  <Icon aria-hidden className="size-4" />
                </motion.span>
                <span className="sr-only">
                  Length: {LEVELS[level].label}. Switch to {LEVELS[next].label.toLowerCase()}
                </span>
              </motion.button>
            ) : null}
            {/* Tall enough to clear the notch, so the text below can use the full width. */}
            <p className="m-0 flex h-7 items-start font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
              {LEVELS[level].label}
            </p>
          </>
        ) : null}

        <AnimatedHeight immediate={streaming || together}>
          {/* A new key when the conversation changes: the old text goes at once and the new one fades in,
              without the blur. One card with it is fine; a screen full of them isn't. */}
          <AnimatePresence key={followed} mode="popLayout" initial={together && hasLevels}>
            <motion.div
              key={level}
              initial={{ opacity: 0, filter: together ? "none" : "blur(6px)" }}
              animate={{ opacity: 1, ...sharp }}
              exit={{ opacity: 0, filter: "blur(6px)" }}
              transition={{ duration: reduce ? 0 : 0.25 }}
              className="text-[15px] leading-7"
            >
              {level === "summary" ? <p className="m-0">{summary}</p> : null}
              {/* role="list": Safari drops list semantics when list-style is none. */}
              {level === "steps" ? (
                <ol role="list" className="m-0 flex list-none flex-col gap-1.5 p-0">
                  {details?.map((item, index) => (
                    <li key={item} className="m-0 flex gap-3">
                      <span aria-hidden className="font-mono text-sm leading-7 text-muted-foreground">
                        {index + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              ) : null}
              {level === "full" ? (
                <p className="m-0 whitespace-pre-wrap">
                  {streaming ? <StreamedText text={children} cursorId={dropId} /> : children}
                </p>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </AnimatedHeight>

        <span role="status" className="sr-only">
          {announcement}
        </span>
      </Surface>
    </motion.div>
  );
}

/* A notched card when there's a level button to sit in the notch, a plain card otherwise. */
function Surface({
  notched,
  className,
  ...props
}: ComponentProps<"article"> & { notched: boolean }) {
  return notched ? (
    <Notched as="article" className={cn("[--notch-n:48px] [--notch-r:20px]", className)} {...props} />
  ) : (
    <article className={cn("bg-card shadow-md", className)} {...props} />
  );
}
