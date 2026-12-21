"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Thinking } from "@/registry/eter/thinking/thinking";

const reasoning = [
  "The user asks how to add a component from eter-ui.",
  "eter-ui ships through the shadcn registry, so the CLI is the way in.",
  "They need Tailwind CSS v4 and a shadcn setup first.",
  "Mention that the code lands in their project and is theirs to change.",
  "Two steps are enough; skip the theming details for now.",
];

// Thoughts arrive one by one, then the trail folds into the notch.
export function ThinkingPreview() {
  const [count, setCount] = useState(0);
  const [run, setRun] = useState(0);
  const done = count > reasoning.length;

  useEffect(() => {
    if (done) return;
    const timeout = setTimeout(() => setCount((value) => value + 1), count === 0 ? 500 : 1100);
    return () => clearTimeout(timeout);
  }, [count, done]);

  return (
    <div className="flex flex-col gap-4">
      <Thinking
        key={run}
        status={done ? "done" : "thinking"}
        thoughts={reasoning.slice(0, Math.max(count, 1))}
      />
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>When it&apos;s done, tap the line or pull it down to read the reasoning.</span>
        <button
          type="button"
          onClick={() => {
            setCount(0);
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
