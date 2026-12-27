import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight">
          <LogoMark className="size-7" />
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link href="/docs/introduction" className="rounded-full px-3 py-2 transition-colors hover:bg-card">
            Docs
          </Link>
          <Link href="/demo" className="rounded-full px-3 py-2 transition-colors hover:bg-card">
            Demo
          </Link>
          <a
            href={site.repo}
            className="flex items-center gap-1 rounded-full px-3 py-2 transition-colors hover:bg-card"
          >
            GitHub
            <ArrowUpRight aria-hidden className="size-3.5" />
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
