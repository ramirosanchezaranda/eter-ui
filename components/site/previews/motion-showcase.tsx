"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { LiveDrop, type LiveDropState } from "@/registry/eter/live-drop/live-drop";
import { RollingNumber } from "@/registry/eter/rolling-number/rolling-number";
import { SilverShimmer } from "@/registry/eter/silver-shimmer/silver-shimmer";

const states: LiveDropState[] = ["idle", "thinking", "listening", "speaking", "done"];

export function LiveDropDemo() {
  const [state, setState] = useState<LiveDropState>("thinking");
  const [level, setLevel] = useState<number | undefined>(undefined);

  return (
    <div className="flex flex-col items-center gap-6 rounded-2xl bg-background p-6 inset-shadow-well">
      <div className="grid h-40 place-items-center">
        <LiveDrop state={state} level={state === "speaking" ? level : undefined} className="size-28" />
      </div>
      <div role="group" aria-label="Drop state" className="flex flex-wrap justify-center gap-1.5">
        {states.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={state === item}
            onClick={() => setState(item)}
            className={cn(
              "rounded-full px-3 py-1.5 font-mono text-xs capitalize transition-colors",
              state === item ? "bg-primary text-primary-foreground" : "bg-card shadow-xs hover:bg-muted",
            )}
          >
            {item}
          </button>
        ))}
      </div>
      {state === "speaking" ? (
        <label className="flex w-full max-w-xs flex-col gap-2 text-xs text-muted-foreground">
          Voice level {level === undefined ? "(auto pulse)" : level.toFixed(2)}
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={level ?? 0}
            onChange={(event) => setLevel(Number(event.target.value))}
            className="accent-[var(--brand)]"
          />
        </label>
      ) : null}
    </div>
  );
}

export function RollingNumberDemo() {
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [tokens, setTokens] = useState(1284);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSeconds((value) => value + 1);
      setTokens((value) => value + Math.floor(20 + Math.random() * 180));
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-background p-6 inset-shadow-well">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Thought for</span>
          <span className="text-4xl font-semibold tracking-tight">
            <RollingNumber value={seconds} />s
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Tokens</span>
          <RollingNumber value={tokens} format={(value) => value.toLocaleString("en-US")} className="text-4xl font-semibold tracking-tight" />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setRunning((value) => !value)}
        className="flex items-center gap-1.5 self-start rounded-full bg-card px-3 py-1.5 text-xs shadow-xs hover:bg-muted"
      >
        {running ? <Pause aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3.5" />}
        {running ? "Pause" : "Play"}
      </button>
    </div>
  );
}

export function SilverShimmerDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="grid h-32 place-items-center rounded-2xl bg-background inset-shadow-well">
        <SilverShimmer className="text-3xl font-semibold tracking-tight">Thinking</SilverShimmer>
      </div>
      {/* eterCore's dark card: #1e1e1e with its blue edge and glow. */}
      <div className="grid h-32 place-items-center rounded-2xl border border-[#7aa8ff] bg-[#1e1e1e] shadow-[0_10px_30px_rgb(130_170_255/0.3)]">
        <SilverShimmer on="contrast" className="text-3xl font-semibold tracking-tight">
          Thinking
        </SilverShimmer>
      </div>
    </div>
  );
}
