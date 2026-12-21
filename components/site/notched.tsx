import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type NotchedProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article";
};

/*
 * A surface with its top-right corner cut out. Put the element that sits in
 * the notch (a button, an avatar) inside, positioned at the top right.
 * Tune the cut with --notch-n (size) and --notch-r (radius).
 */
export function Notched({ as: Tag = "div", className, children, ...props }: NotchedProps) {
  return (
    <Tag className={cn("notched", className)} {...props}>
      <span aria-hidden className="notched-surface" />
      {children}
    </Tag>
  );
}
