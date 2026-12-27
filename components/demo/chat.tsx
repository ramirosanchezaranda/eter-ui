"use client";

import { useChat } from "@ai-sdk/react";
import { APICallError, lastAssistantMessageIsCompleteWithApprovalResponses } from "ai";
import { SquarePen } from "lucide-react";
import { useRef, useState } from "react";
import type { DemoMessage } from "@/lib/demo/tools";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Composer } from "@/registry/eter/composer/composer";
import { Conversation } from "@/registry/eter/message/conversation";
import { Message } from "@/registry/eter/message/message";
import { Answer } from "./answer";
import { useFollow } from "./use-follow";

const suggestions = [
  { label: "Install it", question: "How do I install a component?" },
  { label: "Open an issue", question: "Open an issue asking for voice input in the composer." },
  { label: "Skip the gestures", question: "Can I use it without gestures?" },
  { label: "Change the orange", question: "Can I change the orange?" },
];

/** `live`: Claude answers. If not, a script does. */
export function Chat({ live }: { live: boolean }) {
  const content = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");

  const { messages, setMessages, sendMessage, regenerate, stop, status, error, addToolApprovalResponse } =
    useChat<DemoMessage>({
      // Once the person approves or rejects, the server carries on from there.
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
      // The question goes back to the field, so trying again is one tap.
      onError: () =>
        setMessages((current) => {
          const asked = current.findLastIndex((message) => message.role === "user");
          setInput((typed) => typed || textOf(current[asked]));
          return current.slice(0, asked);
        }),
    });

  const busy = status === "submitted" || status === "streaming";
  const follow = useFollow(content, busy);

  function ask(text: string) {
    if (busy) return;
    follow();
    void sendMessage({ text });
  }

  async function startOver() {
    await stop();
    setMessages([]);
  }

  return (
    <>
      <header className="pt-4 pb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">Demo</h1>
          <span className="flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-medium shadow-xs">
            <span aria-hidden className={cn("size-1.5 rounded-full", live ? "bg-brand" : "bg-muted-foreground")} />
            {live ? "Live" : "Scripted"}
          </span>
          <button
            type="button"
            onClick={startOver}
            className="-mr-3 ml-auto flex h-9 items-center gap-1.5 rounded-full px-3 text-sm transition-colors hover:bg-card"
          >
            <SquarePen aria-hidden className="size-3.5" />
            New chat
          </button>
        </div>
        <p className="mt-2 text-muted-foreground">
          Everything in this chat is an eter-ui component.{" "}
          {live
            ? "Claude answers, with the documentation at hand."
            : "The answers follow a script; the streaming, the tools and the approvals are real."}{" "}
          <a href={`${site.repo}/tree/main/components/demo`} className="underline underline-offset-4">
            See the code
          </a>
          .
        </p>
      </header>

      <div ref={content} className="flex flex-1 flex-col pb-4">
        <Conversation zoomable>
          <Message
            role="assistant"
            summary="Pick a question below, then pinch the answer."
            details={["Pick a question below", "Watch it think, search and answer", "Pinch the answer to make it shorter"]}
          >
            {
              "Ask me about eter-ui, or pick a question below. You'll see me think, search the documentation, and ask before I do anything.\n\nThen pinch an answer to make it shorter. Without a touch screen, use its orange button or the keys 1, 2 and 3."
            }
          </Message>
          {messages.map((message, index) => {
            if (message.role !== "user") return null;
            const answer = messages[index + 1];
            const last = index >= messages.length - 2;
            return (
              <div key={message.id} className="flex flex-col gap-4">
                <Message role="user">{textOf(message)}</Message>
                {answer || busy ? (
                  <Answer
                    message={answer}
                    working={busy && last}
                    last={last}
                    onDecide={addToolApprovalResponse}
                    onRetry={regenerate}
                  />
                ) : null}
              </div>
            );
          })}
        </Conversation>
      </div>

      <div className="sticky bottom-0 -mx-4 bg-linear-to-t from-background from-80% to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          {suggestions.map(({ label, question }) => (
            <button
              key={label}
              type="button"
              aria-disabled={busy}
              onClick={() => ask(question)}
              className="h-9 shrink-0 rounded-full bg-card px-3.5 text-sm shadow-sm transition-[background-color,opacity] hover:bg-muted aria-disabled:opacity-50"
            >
              {label}
            </button>
          ))}
        </div>
        <Composer
          value={input}
          onValueChange={setInput}
          onSubmit={() => {
            ask(input.trim());
            setInput("");
          }}
          onStop={stop}
          status={status}
          // The server says why it refused; for anything else, the composer has its own words.
          error={APICallError.isInstance(error) && error.statusCode! < 500 ? error.message : undefined}
          placeholder="Ask about eter-ui"
        />
        <p className="m-0 mt-2 px-5 text-xs text-muted-foreground pointer-coarse:hidden">
          Enter sends · Shift + Enter adds a line
        </p>
      </div>
    </>
  );
}

const textOf = (message?: DemoMessage) =>
  message?.parts.map((part) => (part.type === "text" ? part.text : "")).join("") ?? "";
