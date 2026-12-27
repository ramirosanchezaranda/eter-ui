"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ArrowUpRight, ChevronDown, Pin, PinOff } from "lucide-react";
import { useId, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { Notched } from "@/registry/eter/notched/notched";
import { SilverShimmer } from "@/registry/eter/silver-shimmer/silver-shimmer";
import { collapse, sharp, springs } from "@/registry/eter/springs/springs";

export type Source = {
  url: string;
  /** The page's title. Without it, the site's name is used. */
  title?: string;
  /** A line or two from the page, shown when the source is pinned. */
  snippet?: string;
};

export type SourcesProps = {
  items: Source[];
  /** True while the model is still looking. */
  loading?: boolean;
  /** Start with the list open instead of the chips. */
  defaultOpen?: boolean;
  /** Controlled pinned sources, by URL. Leave it out to let the component keep its own. */
  pinned?: string[];
  onPinnedChange?: (urls: string[]) => void;
  className?: string;
};

const CHIPS = 4; // with more, the rest wait behind a "+3"

/*
 * The links behind an answer: chips that open into a list. Pull a source and it
 * stretches like a drop; pull far enough and it breaks off and becomes a card.
 */
export function Sources({
  items,
  loading = false,
  defaultOpen = false,
  pinned: controlledPinned,
  onPinnedChange,
  className,
}: SourcesProps) {
  const reduce = useReducedMotion() ?? false;
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [ownPinned, setOwnPinned] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");

  const pinned = controlledPinned ?? ownPinned;
  // A single one left over is shown: "+1" would take the same room.
  const visible = open || items.length <= CHIPS + 1 ? items : items.slice(0, CHIPS);
  const hidden = items.length - visible.length;

  function setPinned(source: Source, pin: boolean) {
    const next = pin ? [...pinned, source.url] : pinned.filter((url) => url !== source.url);
    if (controlledPinned === undefined) setOwnPinned(next);
    onPinnedChange?.(next);
    setAnnouncement(`${pin ? "Pinned" : "Unpinned"} ${siteName(source.url)}`);
  }

  return (
    <section aria-label="Sources" aria-busy={loading || undefined} className={cn("flex flex-col gap-2", className)}>
      {/* Pinned sources sit above the rest, as cards. */}
      <ul role="list" aria-label="Pinned sources" className="m-0 flex list-none flex-col p-0 empty:hidden">
        <AnimatePresence initial={false}>
          {items.map((source, index) =>
            pinned.includes(source.url) ? (
              <motion.li
                key={source.url}
                initial={{ opacity: 0, height: 0, scale: 0.94 }}
                animate={{ opacity: 1, height: "auto", scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.94 }}
                transition={reduce ? { duration: 0 } : { ...springs.soft, height: collapse }}
                className="m-0"
              >
                <PinnedSource
                  source={source}
                  number={index + 1}
                  dropId={`${id}-${source.url}`}
                  reduce={reduce}
                  onUnpin={() => {
                    setPinned(source, false);
                    toggle.current?.focus(); // this card is leaving with the focus
                  }}
                />
              </motion.li>
            ) : null,
          )}
        </AnimatePresence>
      </ul>

      {loading ? (
        <p className="m-0 flex h-8 items-center px-1 text-sm font-medium">
          <SilverShimmer>Finding sources</SilverShimmer>
        </p>
      ) : (
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          onClick={() => setOpen(!open)}
          className="flex h-8 items-center gap-1.5 self-start rounded-full px-1 text-sm font-medium"
        >
          {items.length} {items.length === 1 ? "source" : "sources"}
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={reduce ? { duration: 0 } : springs.snappy}>
            <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
          </motion.span>
        </button>
      )}

      {loading ? (
        <div aria-hidden className="flex flex-wrap gap-2">
          {[112, 140, 96].map((width, index) => (
            <span
              key={width}
              style={{ width, animationDelay: `${index * 160}ms` }}
              className="h-9 rounded-full bg-card shadow-xs motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : (
        <ul
          id={`${id}-list`}
          role="list"
          className={cn("m-0 flex list-none p-0", open ? "flex-col gap-1.5" : "flex-wrap gap-2")}
        >
          {visible.map((source, index) => (
            <SourceItem
              key={source.url}
              source={source}
              number={index + 1}
              dropId={`${id}-${source.url}`}
              open={open}
              pinned={pinned.includes(source.url)}
              reduce={reduce}
              onPinnedChange={(pin) => setPinned(source, pin)}
            />
          ))}
          {hidden > 0 ? (
            <li className="m-0">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="h-9 rounded-full bg-card px-3.5 text-sm text-muted-foreground shadow-xs transition-colors hover:text-foreground"
              >
                +{hidden}
                <span className="sr-only"> more sources</span>
              </button>
            </li>
          ) : null}
        </ul>
      )}

      <span role="status" className="sr-only">
        {loading ? "Finding sources" : announcement}
      </span>
    </section>
  );
}

const RADIUS = 12; // px, a source's drop at rest
const BREAKS_AT = 84; // px of pull before the drop breaks off
const IS_A_TAP = 8; // px: less than this opens the link

type ItemProps = {
  source: Source;
  number: number;
  dropId: string;
  open: boolean;
  pinned: boolean;
  reduce: boolean;
  onPinnedChange: (pinned: boolean) => void;
};

function SourceItem({ source, number, dropId, open, pinned, reduce, onPinnedChange }: ItemProps) {
  const site = siteName(source.url);
  const start = useRef<{ x: number; y: number } | null>(null);
  const pulled = useRef(false);
  const [stretching, setStretching] = useState(false);

  // Where the drop is, from its place in the chip. The neck and the drop left behind follow it.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const neck = useTransform([x, y], ([dx, dy]: number[]) => neckPath(dx, dy));
  const rest = useTransform([x, y], ([dx, dy]: number[]) => RADIUS - 5 * Math.min(Math.hypot(dx, dy) / BREAKS_AT, 1));

  function onPointerDown(event: PointerEvent<HTMLAnchorElement>) {
    if (pinned || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId); // a fast pull leaves the chip in one move
    start.current = { x: event.clientX, y: event.clientY };
    pulled.current = false;
  }

  function onPointerMove(event: PointerEvent<HTMLAnchorElement>) {
    if (!start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    if (!pulled.current) {
      if (Math.hypot(dx, dy) < IS_A_TAP) return;
      pulled.current = true;
      setStretching(true);
      // Still bouncing from the last pull? Stop the spring, or it fights the finger.
      x.stop();
      y.stop();
    }
    x.set(dx);
    y.set(dy);
  }

  function onPointerUp(event: PointerEvent<HTMLAnchorElement>) {
    if (!start.current) return;
    start.current = null;
    if (!pulled.current) return;
    setTimeout(() => (pulled.current = false)); // after the click that may follow this event
    if (event.type === "pointerup" && Math.hypot(x.get(), y.get()) >= BREAKS_AT) {
      setStretching(false);
      onPinnedChange(true);
      // The drop flies from here to the card; when it comes back, it starts in its place.
      requestAnimationFrame(() => {
        x.jump(0);
        y.jump(0);
      });
      return;
    }
    const back = reduce ? { duration: 0 } : springs.drop;
    animate(x, 0, back);
    animate(y, 0, { ...back, onComplete: () => setStretching(false) });
  }

  function onClick(event: MouseEvent) {
    if (pulled.current) event.preventDefault(); // it was a pull, not a tap
  }

  return (
    <motion.li
      layout={!reduce}
      initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, ...sharp }}
      transition={
        reduce ? { duration: 0 } : { ...springs.soft, delay: (number - 1) * 0.05, layout: springs.soft }
      }
      style={{ borderRadius: 18 }}
      className={cn("relative m-0 flex items-center bg-card shadow-xs", stretching && "z-10")}
    >
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer"
        draggable={false}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
        className={cn(
          "flex min-w-0 flex-1 touch-pan-y items-center gap-2 rounded-[18px] text-sm no-underline select-none",
          open ? "gap-3 py-2 pr-2 pl-2.5" : "h-9 pr-3.5 pl-1.5",
        )}
      >
        <span className="relative grid size-6 shrink-0 place-items-center">
          {stretching ? (
            <svg aria-hidden className="pointer-events-none absolute top-3 left-3 size-px overflow-visible fill-brand">
              <motion.circle r={rest} />
              <motion.path d={neck} />
            </svg>
          ) : null}
          {pinned ? null : (
            <motion.span
              layoutId={dropId}
              style={{ x, y }}
              initial={false}
              animate={{ borderRadius: 999 }}
              // It shows up orange, when it arrives and when it comes back from a card, then cools down.
              className={cn(
                "absolute inset-0",
                stretching ? "bg-brand" : "bg-muted transition-colors duration-700 motion-safe:starting:bg-brand",
              )}
            />
          )}
          <motion.span
            style={{ x, y }}
            className={cn(
              "relative font-mono text-xs tabular-nums",
              stretching || pinned ? "text-brand-foreground" : "text-muted-foreground",
              pinned && "grid size-6 place-items-center rounded-full bg-brand",
            )}
          >
            {number}
          </motion.span>
        </span>
        <motion.span layout={reduce ? false : "position"} className="flex min-w-0 flex-col">
          {open ? <span className="truncate font-medium">{source.title ?? site}</span> : null}
          <span className={cn("truncate", open && "text-xs text-muted-foreground")}>{site}</span>
        </motion.span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      {open ? (
        <button
          type="button"
          aria-pressed={pinned}
          onClick={() => onPinnedChange(!pinned)}
          className="mr-1.5 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {pinned ? <PinOff aria-hidden className="size-4" /> : <Pin aria-hidden className="size-4" />}
          <span className="sr-only">Pin {site}</span>
        </button>
      ) : null}
    </motion.li>
  );
}

type PinnedProps = { source: Source; number: number; dropId: string; reduce: boolean; onUnpin: () => void };

/* The source as a card. The drop that broke off is now the button in the notch. */
function PinnedSource({ source, number, dropId, reduce, onUnpin }: PinnedProps) {
  const site = siteName(source.url);
  return (
    <div className="pb-3">
      <Notched as="article" className="rounded-3xl px-5 pt-4 pb-5 [--notch-n:48px] [--notch-r:20px]">
        <button
          type="button"
          onClick={onUnpin}
          className="absolute top-1 right-1 grid size-10 place-items-center text-brand-foreground"
        >
          <motion.span
            layoutId={dropId}
            transition={{ layout: reduce ? { duration: 0 } : springs.soft }}
            style={{ borderRadius: 999 }}
            className="absolute inset-0 bg-brand shadow-brand"
          />
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reduce ? { duration: 0 } : { ...springs.snappy, delay: 0.25 }}
            className="relative"
          >
            <PinOff aria-hidden className="size-4" />
          </motion.span>
          <span className="sr-only">Unpin {site}</span>
        </button>
        {/* Tall enough to clear the notch, so the text below can use the full width. */}
        <p className="m-0 flex h-7 items-start font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
          {number} · {site}
        </p>
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium no-underline underline-offset-4 hover:underline"
        >
          {source.title ?? site}
          <ArrowUpRight aria-hidden className="size-4 shrink-0" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        {source.snippet ? <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">{source.snippet}</p> : null}
      </Notched>
    </div>
  );
}

/*
 * The neck between the drop that stays and the one you pull: two curves that pinch
 * in the middle, tighter as they part. Past BREAKS_AT there's no neck, so they split.
 * An SVG "gooey" filter gives a similar look, but it's redrawn on every frame.
 */
function neckPath(dx: number, dy: number) {
  const distance = Math.hypot(dx, dy);
  if (distance < 1 || distance >= BREAKS_AT) return "";
  const pull = distance / BREAKS_AT; // 0 at rest, 1 when it breaks
  // A unit vector across the pull, to step from the center line to each side.
  const across = { x: -dy / distance, y: dx / distance };
  const at = (along: number, side: number) => `${dx * along + across.x * side} ${dy * along + across.y * side}`;
  const from = RADIUS - 5 * pull;
  const pinch = RADIUS * (1 - pull) ** 1.5;
  return `M ${at(0, from)} Q ${at(0.5, pinch)} ${at(1, RADIUS)} L ${at(1, -RADIUS)} Q ${at(0.5, -pinch)} ${at(0, -from)} Z`;
}

function siteName(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url; // not a full address: show it as it came
  }
}
