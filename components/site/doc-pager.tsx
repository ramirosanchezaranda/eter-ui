import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getNeighbors } from "@/lib/docs";

export function DocPager({ slug }: { slug: string }) {
  const { previous, next } = getNeighbors(slug);

  return (
    <nav aria-label="Previous and next page" className="mt-12 grid gap-3 sm:grid-cols-2">
      {previous ? (
        <Link
          href={`/docs/${previous.slug}`}
          className="flex flex-col gap-1 rounded-2xl bg-background px-5 py-4 inset-shadow-well transition-[background-color,box-shadow,translate] duration-200 hover:bg-card hover:shadow-md hover:inset-shadow-none motion-safe:hover:-translate-y-0.5"
        >
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowLeft aria-hidden className="size-3.5" /> Previous
          </span>
          <span className="font-medium">{previous.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/docs/${next.slug}`}
          className="flex flex-col items-end gap-1 rounded-2xl bg-background px-5 py-4 text-right inset-shadow-well transition-[background-color,box-shadow,translate] duration-200 hover:bg-card hover:shadow-md hover:inset-shadow-none motion-safe:hover:-translate-y-0.5"
        >
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            Next <ArrowRight aria-hidden className="size-3.5" />
          </span>
          <span className="font-medium">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
