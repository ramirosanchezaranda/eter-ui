"use client";

import { motion } from "motion/react";
import { ArrowUpRight, PinOff } from "lucide-react";
import { Notched } from "@/registry/eter/notched/notched";
import { springs } from "@/registry/eter/springs/springs";
import { siteName } from "./site-name";
import type { Source } from "./sources";

type PinnedSourceProps = {
  source: Source;
  name: string;
  number: number;
  dropId: string;
  reduce: boolean;
  onUnpin: () => void;
};

/* The source as a card. The drop that broke off is now the button in the notch. */
export function PinnedSource({ source, name, number, dropId, reduce, onUnpin }: PinnedSourceProps) {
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
          <span className="sr-only">Unpin {name}</span>
        </button>
        {/* Tall enough to clear the notch, so the text below can use the full width. */}
        <p className="m-0 flex h-7 items-start font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
          {number} · {siteName(source.url)}
        </p>
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium no-underline underline-offset-4 hover:underline"
        >
          {source.title ?? name}
          <ArrowUpRight aria-hidden className="size-4 shrink-0" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        {source.snippet ? <p className="m-0 mt-1 text-sm leading-6 text-muted-foreground">{source.snippet}</p> : null}
      </Notched>
    </div>
  );
}
