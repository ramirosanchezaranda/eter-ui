"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Conversation } from "@/registry/eter/message/conversation";
import { Message } from "@/registry/eter/message/message";
import { Versions } from "@/registry/eter/message/versions";

const question = "How do I add a component from eter-ui?";
const answer =
  "Make sure your project has Tailwind CSS v4 and shadcn set up. Then run the shadcn CLI with the component's registry URL. It copies the files into your project and installs what they need, so you can change any line.";
const steps = ["Set up Tailwind CSS v4 and shadcn", "Run npx shadcn add with the registry URL", "Edit the copied files as you like"];
const summary = "Run the shadcn CLI with the component's URL; the code is yours.";

const regenerated = [
  "Copy the component with the shadcn CLI. It's yours to edit.",
  "Run npx shadcn add with the component's registry URL. The files land in your project, so you can change anything.",
  "Use the shadcn CLI: it copies the component and its dependencies into your project. From there, it's regular code you own.",
];

const chat = [
  {
    question: "What do I need before I install eter-ui? I already have a Next.js app with a few pages.",
    answer:
      "Your app needs React 19 and Tailwind CSS v4. Then run the shadcn init command, which adds a components.json file and the theme variables. If you already use shadcn, you're ready.",
    steps: ["Check React 19 and Tailwind CSS v4", "Run npx shadcn init"],
    summary: "React 19, Tailwind CSS v4 and a shadcn setup.",
  },
  {
    question: "And can I change the orange?",
    answer:
      "Yes. The accent is one CSS variable, --brand, with --brand-foreground for the text on top of it. Change both in your global CSS and every component follows. Check the contrast: white on the default orange doesn't pass.",
    steps: ["Set --brand in your global CSS", "Set --brand-foreground for the text on it", "Check the contrast"],
    summary: "Yes: change --brand and --brand-foreground.",
  },
];

export function MessagePreview() {
  return (
    <div className="flex flex-col gap-8">
      <StreamingDemo />
      <div className="flex flex-col gap-3">
        <p className="m-0 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Whole conversation</p>
        <Conversation zoomable>
          {chat.flatMap(({ question, answer, steps, summary }) => [
            <Message key={question} role="user">
              {question}
            </Message>,
            <Message key={summary} role="assistant" summary={summary} details={steps}>
              {answer}
            </Message>,
          ])}
        </Conversation>
        <p className="m-0 text-xs text-muted-foreground">
          Put one finger on each answer and pinch: they all change. Or use the buttons on top.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <p className="m-0 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Versions</p>
        <Versions>
          {regenerated.map((text) => (
            <Message key={text} role="assistant">
              {text}
            </Message>
          ))}
        </Versions>
        <p className="m-0 text-xs text-muted-foreground">Swipe the answer sideways, or use the arrows.</p>
      </div>
    </div>
  );
}

function StreamingDemo() {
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
