"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { ToolCall, type ToolCallStatus } from "@/registry/eter/tool-call/tool-call";

const sources = [
  "nextjs.org — Getting started",
  "ui.shadcn.com — Installation",
  "tailwindcss.com — Tailwind CSS v4",
];

// One call that succeeds and one that fails, so both endings show.
export function ToolCallPreview() {
  const [run, setRun] = useState(0);
  const [search, setSearch] = useState<ToolCallStatus>("running");
  const [fetchStatus, setFetchStatus] = useState<ToolCallStatus>("running");

  useEffect(() => {
    const done = setTimeout(() => setSearch("done"), 2200);
    const failed = setTimeout(() => setFetchStatus("error"), 3200);
    return () => {
      clearTimeout(done);
      clearTimeout(failed);
    };
  }, [run]);

  return (
    <div className="flex flex-col gap-3">
      <ToolCall key={`search-${run}`} status={search} label="Searching the web" summary="Found 3 sources">
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
          {sources.map((source) => (
            <li key={source} className="m-0">
              {source}
            </li>
          ))}
        </ul>
      </ToolCall>
      <ToolCall
        key={`fetch-${run}`}
        status={fetchStatus}
        label="Reading the changelog"
        error="The page didn't answer in time."
      />
      <button
        type="button"
        onClick={() => {
          setSearch("running");
          setFetchStatus("running");
          setRun((value) => value + 1);
        }}
        className="flex items-center gap-1.5 self-end rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-card"
      >
        <RotateCcw aria-hidden className="size-3.5" />
        Replay
      </button>
    </div>
  );
}
