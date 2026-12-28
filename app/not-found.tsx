import type { Metadata } from "next";
import Link from "next/link";
import { LiveDrop } from "@/registry/eter/live-drop/live-drop";
import { Notched } from "@/registry/eter/notched/notched";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 md:px-6">
      <Notched as="section" className="px-6 pt-10 pb-8 [--notch-n:72px] md:px-12 md:pt-16 md:pb-12">
        <LiveDrop className="absolute top-1.5 right-1.5 size-[60px]" />
        <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">There&apos;s nothing here.</h1>
        <p className="mt-4 text-muted-foreground">The link may be old, or have a typo.</p>
        <p className="mt-8 flex flex-wrap gap-6">
          <Link href="/docs/introduction" className="underline underline-offset-4">
            Go to the docs
          </Link>
          <Link href="/" className="underline underline-offset-4">
            Go home
          </Link>
        </p>
      </Notched>
    </main>
  );
}
