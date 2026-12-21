"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Conversation, Message } from "@/registry/eter/message/message";

const question = "How do I add a component from eter-ui?";
const answer =
  "Make sure your project has Tailwind CSS v4 and shadcn set up. Then run the shadcn CLI with the component's registry URL. It copies the files into your project and installs what they need, so you can change any line.";
const steps = ["Set up Tailwind CSS v4 and shadcn", "Run npx shadcn add with the registry URL", "Edit the copied files as you like"];
const summary = "Run the shadcn CLI with the component's URL; the code is yours.";

export function MessagePreview() {
  const words = answer.split(" ");
  const [count, setCount] = useState(0);
  const [run, setRun] = useState(0);
  const done = count >= words.length;

  useEffect(() => {
    if (done) return;
    const timeout = setTimeout(() => setCount((value) => value + 1), count === 0 ? 600 : 60);
    return () => clearTimeout(timeout);
  }, [count, done]);

  return (
    <div className="flex flex-col gap-4">
      <Conversation key={run}>
        <Message role="user">{question}</Message>
        {count > 0 ? (
          <Message role="assistant" streaming={!done} summary={summary} details={steps}>
            {words.slice(0, count).join(" ")}
          </Message>
        ) : null}
      </Conversation>
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Pinch the answer, tap the orange button, or focus it and press 1, 2, 3.</span>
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
