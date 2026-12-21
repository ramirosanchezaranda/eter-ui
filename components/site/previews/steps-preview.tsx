"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Steps, type Step } from "@/registry/eter/steps/steps";

const labels = [
  { label: "Read the request", detail: "A book tracker with ratings" },
  { label: "Draft the schema", detail: "books, authors, reading_log" },
  { label: "Write the migration" },
  { label: "Seed sample data" },
];

// Every step completes after a moment, so the drop keeps running down the rail.
export function StepsPreview() {
  const [current, setCurrent] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (current > labels.length) return;
    const timeout = setTimeout(() => setCurrent((value) => value + 1), current === 0 ? 700 : 1600);
    return () => clearTimeout(timeout);
  }, [current]);

  const steps: Step[] = labels.map((step, index) => ({
    ...step,
    status: index < current - 1 ? "done" : index === current - 1 ? "active" : "pending",
  }));

  return (
    <div className="flex flex-col gap-4">
      <div key={run} className="rounded-3xl bg-card p-6 shadow-md">
        <Steps steps={steps} />
      </div>
      <button
        type="button"
        onClick={() => {
          setCurrent(0);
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
