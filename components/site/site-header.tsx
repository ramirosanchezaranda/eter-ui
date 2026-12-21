import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden className="size-3 rounded-full bg-brand" />
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link href="/docs/introduction" className="rounded-full px-3 py-2 transition-colors hover:bg-card">
            Docs
          </Link>
          <a
            href={site.repo}
            className="flex items-center gap-1 rounded-full px-3 py-2 transition-colors hover:bg-card"
          >
            GitHub
            <ArrowUpRight aria-hidden className="size-3.5" />
          </a>
        </nav>
      </div>
    </header>
  );
}
