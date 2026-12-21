import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SilverShimmerProps = HTMLAttributes<HTMLSpanElement> & {
  /** "dark" metal for light surfaces (default), "light" metal for dark ones. */
  tone?: "dark" | "light";
};

/*
 * Text in the halftone silver of eterCore's logo, with a light sweeping across.
 * Use it for states that are still in progress, like "Thinking".
 * The styles live in globals.css (.silver-shimmer); reduced motion stops the sweep.
 */
export function SilverShimmer({ tone = "dark", className, ...props }: SilverShimmerProps) {
  return (
    <span
      data-tone={tone === "light" ? "light" : undefined}
      className={cn("silver-shimmer", className)}
      {...props}
    />
  );
}
