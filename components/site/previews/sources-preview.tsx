"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Message } from "@/registry/eter/message/message";
import { Sources, type Source } from "@/registry/eter/sources/sources";

const items: Source[] = [
  {
    url: "https://nextjs.org/docs/app/getting-started/installation",
    title: "Installation",
    snippet: "How to create a new Next.js application, with the App Router and TypeScript.",
  },
  {
    url: "https://ui.shadcn.com/docs/registry",
    title: "Registry introduction",
    snippet: "Run your own code registry and share components with the shadcn CLI.",
  },
  {
    url: "https://tailwindcss.com/docs/theme",
    title: "Theme variables",
    snippet: "Using utility classes as an API for your design tokens.",
  },
  { url: "https://motion.dev/docs/react", title: "Get started with Motion for React" },
  { url: "https://www.w3.org/TR/WCAG22/", title: "Web Content Accessibility Guidelines 2.2" },
];

// The model looks for sources, then they arrive one after another.
export function SourcesPreview() {
  const [run, setRun] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 1600);
    return () => clearTimeout(timeout);
  }, [run]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <Message role="assistant" className="max-w-full">
        Create the app, then add components with the shadcn CLI. Each one brings the tokens it needs.
      </Message>
      <Sources key={run} items={items} loading={loading} />
      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Pull a source sideways until it breaks off, or open the list and use its pin.</span>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setRun((value) => value + 1);
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors hover:bg-card"
        >
          <RotateCcw aria-hidden className="size-3.5" />
          Replay
        </button>
      </div>
    </div>
  );
}
