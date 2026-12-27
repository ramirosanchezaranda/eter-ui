"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SilverShimmer } from "@/registry/eter/silver-shimmer/silver-shimmer";
import { collapse, springs } from "@/registry/eter/springs/springs";
import { PinnedSource } from "./pinned-source";
import { siteName } from "./site-name";
import { SourceItem } from "./source-item";

export type Source = {
  /** Where it opens, in a new tab. Each one has to be different. */
  url: string;
  /** The page's title. Without it, the site's name is used. */
  title?: string;
  /** A line or two from the page, shown when the source is pinned. */
  snippet?: string;
};

export type SourcesProps = {
  /** The sources, numbered in this order. */
  items: Source[];
  /** True while the model is still looking. */
  loading?: boolean;
  /** Start with the list open instead of the chips. */
  defaultOpen?: boolean;
  /** Controlled pinned sources, by URL. Leave it out to let the component keep its own. */
  pinned?: string[];
  /** The person pinned a source, or unpinned it. */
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

  // A source goes by its site. When several come from the same one, by its title.
  const sites = items.map((item) => siteName(item.url));
  const nameOf = (source: Source) => {
    const site = siteName(source.url);
    const repeated = sites.filter((other) => other === site).length > 1;
    return (repeated && source.title) || site;
  };

  const pinned = controlledPinned ?? ownPinned;
  // A single one left over is shown: "+1" would take the same room.
  const visible = open || items.length <= CHIPS + 1 ? items : items.slice(0, CHIPS);
  const hidden = items.length - visible.length;

  function setPinned(source: Source, pin: boolean) {
    const next = pin ? [...pinned, source.url] : pinned.filter((url) => url !== source.url);
    if (controlledPinned === undefined) setOwnPinned(next);
    onPinnedChange?.(next);
    setAnnouncement(`${pin ? "Pinned" : "Unpinned"} ${nameOf(source)}`);
  }

  return (
    <div role="group" aria-label="Sources" aria-busy={loading || undefined} className={cn("flex flex-col gap-2", className)}>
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
                  name={nameOf(source)}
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
              className="h-9 rounded-full bg-muted motion-safe:animate-pulse"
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
              name={nameOf(source)}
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
                className="h-9 rounded-full bg-card px-3.5 text-sm text-muted-foreground shadow-sm transition-colors hover:text-foreground"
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
    </div>
  );
}
