import { prefersReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { ApprovalCard } from "./approval-card/approval-card";
import { ApprovalQueue } from "./approval-card/approval-queue";
import { Composer } from "./composer/composer";
import { LiveDrop } from "./live-drop/live-drop";
import { Conversation } from "./message/conversation";
import { Message } from "./message/message";
import { Versions } from "./message/versions";
import { MessageActions } from "./message-actions/message-actions";
import { Sources } from "./sources/sources";
import { Steps } from "./steps/steps";
import { Thinking } from "./thinking/thinking";
import { ToolCall } from "./tool-call/tool-call";

/*
 * A saved conversation is rendered on the server, which doesn't know if the person prefers
 * reduced motion. That preference may change how things move, never what's in the HTML:
 * otherwise React throws the server's work away and complains in the console.
 */
const nothing = () => {};
const cases: Record<string, ReactNode> = {
  Conversation: (
    <Conversation zoomable>
      <Message role="user">Question</Message>
      <Message role="assistant" summary="Short" details={["One"]}>
        The full answer.
      </Message>
      <Message role="assistant" streaming>
        Half an
      </Message>
    </Conversation>
  ),
  Versions: (
    <Versions>
      <Message role="assistant">First</Message>
      <Message role="assistant">Second</Message>
    </Versions>
  ),
  MessageActions: <MessageActions actions={[]} defaultOpen />,
  Composer: <Composer value="Hello" onValueChange={nothing} onSubmit={nothing} />,
  "Composer, streaming": <Composer value="" status="streaming" onValueChange={nothing} onSubmit={nothing} onStop={nothing} />,
  Thinking: <Thinking status="thinking" thoughts={["One", "Two", "Three"]} />,
  "Thinking, done": <Thinking status="done" thoughts={["One", "Two"]} duration={3} />,
  Steps: (
    <Steps
      steps={[
        { label: "One", status: "done" },
        { label: "Two", status: "active" },
        { label: "Three", status: "pending" },
      ]}
    />
  ),
  "ToolCall, running": <ToolCall status="running" label="Search" />,
  "ToolCall, done": (
    <ToolCall status="done" label="Search" summary="3 results">
      Results
    </ToolCall>
  ),
  "ToolCall, error": <ToolCall status="error" label="Search" error="No answer" />,
  ApprovalCard: <ApprovalCard title="Send" />,
  "ApprovalCard, approved": <ApprovalCard title="Send" status="approved" />,
  "ApprovalCard, rejected": <ApprovalCard title="Send" status="rejected" />,
  ApprovalQueue: (
    <ApprovalQueue>
      <ApprovalCard title="First" />
      <ApprovalCard title="Second" />
    </ApprovalQueue>
  ),
  Sources: <Sources items={[{ url: "https://nextjs.org" }]} pinned={["https://nextjs.org"]} />,
  "LiveDrop, listening": <LiveDrop state="listening" />,
  "LiveDrop, speaking": <LiveDrop state="speaking" level={0.5} />,
};

afterEach(() => {
  prefersReducedMotion.current = null;
  vi.restoreAllMocks();
});

test.each(Object.entries(cases))("%s: the browser agrees with the server's HTML", async (_, ui) => {
  const errors = vi.spyOn(console, "error").mockImplementation(nothing);
  const container = document.body.appendChild(document.createElement("div"));

  prefersReducedMotion.current = false; // the server can't know
  container.innerHTML = renderToString(ui);

  prefersReducedMotion.current = true;
  const root = hydrateRoot(container, ui, { onRecoverableError: (error) => console.error(error) });
  await new Promise((resolve) => setTimeout(resolve, 50));

  expect(errors.mock.calls.map(([message]) => String(message).split("\n")[0])).toEqual([]);
  root.unmount();
  container.remove();
});
