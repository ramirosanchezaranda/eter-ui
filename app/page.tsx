import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PressLink, Reveal, StreamedWords } from "@/components/site/motion";
import { Showcase } from "@/components/site/showcase";
import { Notched } from "@/registry/eter/notched/notched";
import { docs } from "@/lib/docs";
import { site } from "@/lib/site";

const principles = [
  {
    title: "Notched shapes",
    text: "A corner cut out where an avatar, a button or a tab sits, like the one above.",
  },
  {
    title: "Elastic motion",
    text: "Four spring presets, and blur that never lands on the text you are reading.",
  },
  {
    title: "Gestures with a way out",
    text: "Pinch, stretch and slide. Each one has a button and a keyboard path.",
  },
];

export default function Home() {
  const components = docs.filter((doc) => doc.component);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 pb-16 md:gap-6 md:px-6">
      <Reveal large>
        <Notched as="section" className="px-6 pt-10 pb-8 [--notch-n:72px] md:px-12 md:pt-16 md:pb-12 md:[--notch-n:112px] md:[--notch-r:32px]">
          <PressLink
            href="/docs/introduction"
            className="absolute top-1.5 right-1.5 grid size-[60px] place-items-center rounded-full bg-brand text-brand-foreground shadow-brand md:top-2 md:right-2 md:size-24"
          >
            <ArrowUpRight aria-hidden className="size-6 md:size-9" />
            <span className="sr-only">Read the docs</span>
          </PressLink>

          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            v1.0 · MIT · built in public
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-7xl">
            <StreamedWords text="React components for AI interfaces." />
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
            Messages, a composer, reasoning, approvals and sources, with notched shapes and an elastic
            feel. Add them with the shadcn CLI and own the code.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/docs/introduction"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm inset-shadow-[0_1px_0_rgb(255_255_255/0.12)]"
            >
              Get started
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex h-11 items-center rounded-full bg-card px-5 text-sm font-medium shadow-sm ring-1 ring-border transition-colors hover:bg-muted"
            >
              Try the demo
            </Link>
          </div>
        </Notched>
      </Reveal>

      <section aria-labelledby="showcase-title" className="px-2 py-10 md:px-12 md:py-14">
        <h2 id="showcase-title" className="mb-8 text-2xl font-semibold tracking-tight md:text-3xl">
          Pinch, pull, slide
        </h2>
        <Showcase />
      </section>

      <Reveal large>
        <section aria-labelledby="components-title" className="rounded-3xl bg-card px-6 py-8 shadow-md md:px-12 md:py-12">
          <h2 id="components-title" className="text-2xl font-semibold tracking-tight md:text-3xl">
            Components
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {components.map((doc, index) => (
              <li key={doc.slug}>
                <Reveal className="h-full" delay={0.08 + index * 0.06}>
                  <Link
                    href={`/docs/${doc.slug}`}
                    className="flex h-full flex-col gap-3 rounded-2xl bg-background p-5 inset-shadow-well transition-[background-color,box-shadow,translate] duration-200 hover:bg-card hover:shadow-md hover:inset-shadow-none motion-safe:hover:-translate-y-0.5"
                  >
                    <span className="font-medium">{doc.title}</span>
                    <span className="text-sm text-muted-foreground">{doc.description}</span>
                  </Link>
                </Reveal>
              </li>
            ))}
            <li className="sm:col-span-2 lg:col-span-1">
              <Link
                href="/demo"
                className="flex h-full flex-col gap-3 rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm transition-[box-shadow,translate] duration-200 hover:shadow-md motion-safe:hover:-translate-y-0.5"
              >
                <span className="flex items-center gap-2 font-medium">
                  All together
                  <span aria-hidden className="size-2 rounded-full bg-brand" />
                </span>
                <span className="text-sm opacity-80">A chat made with every one of them. Ask it something.</span>
              </Link>
            </li>
          </ul>
        </section>
      </Reveal>

      <section aria-labelledby="principles-title" className="grid gap-4 md:grid-cols-3 md:gap-6">
        <h2 id="principles-title" className="sr-only">
          Principles
        </h2>
        {principles.map((principle, index) => (
          <Reveal key={principle.title} delay={index * 0.08} className="flex flex-col gap-2 rounded-3xl bg-card p-6 shadow-md">
            <span className="font-mono text-xs text-muted-foreground">0{index + 1}</span>
            <h3 className="font-semibold">{principle.title}</h3>
            <p className="text-sm text-muted-foreground">{principle.text}</p>
          </Reveal>
        ))}
      </section>

      <footer className="px-2 pt-4 text-sm text-muted-foreground">
        Built in public by{" "}
        <a href={site.author.url} className="underline underline-offset-4">
          {site.author.name}
        </a>
        .
      </footer>
    </main>
  );
}
