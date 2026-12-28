import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type SilverShimmerProps = HTMLAttributes<HTMLSpanElement> & {
  /** What's under the text: "surface" by default, or "contrast" for a primary one, like a black button. */
  on?: "surface" | "contrast";
};

// Two metals: graphite for light surfaces (6:1 or more on white), silver for dark ones.
const GRAPHITE =
  "[--beam:rgb(255_255_255/0.85)] [--dot:rgb(17_17_19/0.28)] [--metal:linear-gradient(#2f3238,#5c606a_48%,#3a3d44)]";
const SILVER =
  "[--beam:#ffffff] [--dot:rgb(92_96_106/0.45)] [--metal:linear-gradient(#ffffff,#b9bec8_45%,#f4f5f7_60%,#8d929c)]";
// The same two, for the dark theme. Tailwind needs to see the full class names.
const DARK_GRAPHITE =
  "dark:[--beam:rgb(255_255_255/0.85)] dark:[--dot:rgb(17_17_19/0.28)] dark:[--metal:linear-gradient(#2f3238,#5c606a_48%,#3a3d44)]";
const DARK_SILVER =
  "dark:[--beam:#ffffff] dark:[--dot:rgb(92_96_106/0.45)] dark:[--metal:linear-gradient(#ffffff,#b9bec8_45%,#f4f5f7_60%,#8d929c)]";

/*
 * Text in the halftone silver of eterCore's logo, with a light sweeping across.
 * Use it for states that are still in progress, like "Thinking".
 */
export function SilverShimmer({ on = "surface", className, ...props }: SilverShimmerProps) {
  return (
    <span
      className={cn(
        // From top to bottom: the light, a grid of dots, and the metal. The text cuts them out.
        "bg-[image:linear-gradient(100deg,transparent_40%,var(--beam)_50%,transparent_60%),radial-gradient(circle,var(--dot)_0.04em,transparent_0.06em),var(--metal)]",
        "bg-size-[250%_100%,0.16em_0.16em,100%_100%] bg-position-[150%_0,0_0,0_0] bg-clip-text text-transparent",
        // A layer of its own, so the sweep doesn't repaint the card under it.
        "animate-silver-sweep will-change-transform",
        "motion-reduce:animate-none motion-reduce:bg-position-[-50%_0,0_0,0_0]",
        "forced-colors:bg-none forced-colors:text-[CanvasText]",
        on === "surface" ? [GRAPHITE, DARK_SILVER] : [SILVER, DARK_GRAPHITE],
        className,
      )}
      {...props}
    />
  );
}
