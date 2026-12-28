import type { HTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";

export type NotchedProps = HTMLAttributes<HTMLElement> & {
  /** The element to render, "div" by default. */
  as?: "div" | "section" | "article";
  ref?: Ref<HTMLElement>;
};

// The outline, clockwise from the top left. The "ccw" arc is the inner corner of the notch.
const OUTLINE = `shape(${[
  "from 0 var(--notch-r)",
  "arc to var(--notch-r) 0 of var(--notch-r) cw",
  "hline to calc(100% - var(--notch-n) - var(--notch-r))",
  "arc to calc(100% - var(--notch-n)) var(--notch-r) of var(--notch-r) cw",
  "vline to calc(var(--notch-n) - var(--notch-r))",
  "arc to calc(100% - var(--notch-n) + var(--notch-r)) var(--notch-n) of var(--notch-r) ccw",
  "hline to calc(100% - var(--notch-r))",
  "arc to 100% calc(var(--notch-n) + var(--notch-r)) of var(--notch-r) cw",
  "vline to calc(100% - var(--notch-r))",
  "arc to calc(100% - var(--notch-r)) 100% of var(--notch-r) cw",
  "hline to var(--notch-r)",
  "arc to 0 calc(100% - var(--notch-r)) of var(--notch-r) cw",
  "close",
].join(", ")})`;

// Every layer sits behind the content, so focus rings and text are never clipped.
const LAYER = "absolute -z-10 rounded-(--notch-r)";

/*
 * A surface with its top-right corner cut out. Put the element that sits in
 * the notch (a button, an avatar) inside, positioned at the top right.
 * Tune the cut with --notch-n (size) and --notch-r (radius).
 * Browsers without clip-path: shape() show a plain rounded card.
 *
 * The shadow is cast by two boxes hidden behind the shape:
 *
 *   +---------+        the second one, left of the notch
 *   |         | notch
 *   +---------+-----+
 *   |               |  the first one, everything below it
 *   +---------------+
 *
 * filter: drop-shadow() would follow the outline by itself, but the browser recalculates
 * it on every frame of whatever moves on top of the card. On a weak GPU that took a
 * streaming message down to 4 frames per second. An even rounded box has a fast path.
 */
export function Notched({ as: Tag = "div", className, children, ref, ...props }: NotchedProps) {
  return (
    <Tag
      // div, section and article are all HTMLElements; TS can't match the ref across the union.
      ref={ref as Ref<HTMLDivElement>}
      className={cn(
        "relative isolate [--notch-n:72px] [--notch-r:24px]",
        // Shorter than this, the right edge's two corners overlap and the shape breaks.
        "min-h-[calc(var(--notch-n)+2*var(--notch-r))]",
        className,
      )}
      {...props}
    >
      <span aria-hidden className={cn(LAYER, "inset-x-0 top-(--notch-n) bottom-0 shadow-notch")} />
      {/* They overlap by one radius, so the rounded corners where they meet leave no gap. */}
      <span
        aria-hidden
        className={cn(LAYER, "top-0 right-(--notch-n) left-0 h-[calc(var(--notch-n)+var(--notch-r))] shadow-notch")}
      />
      <span aria-hidden className={cn(LAYER, "inset-0 bg-card")} style={{ clipPath: OUTLINE }} />
      {children}
    </Tag>
  );
}
