"use client";

import type { ChatAddToolApproveResponseFunction } from "ai";
import { Copy, RotateCcw } from "lucide-react";
import type { DemoMessage } from "@/lib/demo/tools";
import { ApprovalCard, type ApprovalStatus } from "@/registry/eter/approval-card/approval-card";
import { ConversationDetail } from "@/registry/eter/message/conversation";
import { Message } from "@/registry/eter/message/message";
import { MessageActions } from "@/registry/eter/message-actions/message-actions";
import { Sources } from "@/registry/eter/sources/sources";
import { Steps } from "@/registry/eter/steps/steps";
import { Thinking } from "@/registry/eter/thinking/thinking";
import { ToolCall } from "@/registry/eter/tool-call/tool-call";
import { site } from "@/lib/site";

type Part = DemoMessage["parts"][number];
type PartOf<T extends Part["type"]> = Extract<Part, { type: T }>;

export type AnswerProps = {
  /** Empty while the first piece of the answer is on its way. */
  message?: DemoMessage;
  /** The model is still working on this answer. */
  working: boolean;
  /** The last answer is the only one that can be approved or asked again. */
  last: boolean;
  onDecide: ChatAddToolApproveResponseFunction;
  onRetry: () => void;
};

/*
 * One answer, with everything the model did to get to it. Each part of the AI SDK's
 * message goes to its component, always in the same order.
 */
export function Answer({ message, working, last, onDecide, onRetry }: AnswerProps) {
  const parts = message?.parts ?? [];
  const all = <T extends Part["type"]>(type: T) => parts.filter((part): part is PartOf<T> => part.type === type);

  const text = all("text").map((part) => part.text).join("\n\n").trim();
  const thoughts = all("reasoning").flatMap((part) => part.text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean));
  const searches = all("tool-searchDocs");
  const issues = all("tool-openIssue");
  // The shorter versions arrive after the text. Until then, the drop waits at the end of it.
  const shorter = all("tool-shortenAnswer").find((part) => part.state !== "input-streaming")?.input;
  const writing = working && !shorter;

  const nothingYet = !text && thoughts.length === 0 && searches.length === 0 && issues.length === 0;
  const thinking = working && (nothingYet || parts.at(-1)?.type === "reasoning");
  const pages = searches.flatMap((part) => (part.state === "output-available" ? part.output : []));
  const sources = pages.filter((page, index) => pages.findIndex(({ url }) => url === page.url) === index);

  return (
    <div className="flex flex-col">
      {thinking || thoughts.length > 0 ? (
        <ConversationDetail className="pb-3">
          <Thinking status={thinking ? "thinking" : "done"} thoughts={thoughts} className="max-w-md" />
        </ConversationDetail>
      ) : null}

      {searches.map((part) => (
        <ConversationDetail key={part.toolCallId} className="pb-3">
          <SearchDocs part={part} working={working} />
        </ConversationDetail>
      ))}

      {issues.map((part) => (
        <OpenIssue key={part.toolCallId} part={part} working={working} last={last} onDecide={onDecide} />
      ))}

      {text ? (
        <Message
          role="assistant"
          streaming={writing}
          summary={shorter?.summary ?? (writing ? "" : undefined)}
          details={shorter?.steps}
        >
          {text}
        </Message>
      ) : null}

      {text && !working ? (
        <ConversationDetail className="flex flex-col items-start gap-3 pt-3">
          {sources.length > 0 ? (
            <Sources items={sources.map(({ url, title, description }) => ({ url, title, snippet: description }))} />
          ) : null}
          <MessageActions
            actions={[
              { label: "Copy", icon: Copy, done: "Copied", onSelect: () => navigator.clipboard?.writeText(text) },
              ...(last ? [{ label: "Try again", icon: RotateCcw, onSelect: onRetry }] : []),
            ]}
          />
        </ConversationDetail>
      ) : null}
    </div>
  );
}

function SearchDocs({ part, working }: { part: PartOf<"tool-searchDocs">; working: boolean }) {
  const found = part.state === "output-available" ? part.output.length : 0;
  return (
    <ToolCall
      // Stopped halfway, it isn't running anymore.
      status={part.state === "output-available" ? "done" : working ? "running" : "error"}
      label="Searching the docs"
      summary={found === 0 ? "Found nothing" : `Found ${found} ${found === 1 ? "page" : "pages"}`}
      error={part.state === "output-error" ? part.errorText : "It was stopped."}
      className="max-w-md"
    >
      <p className="m-0 font-mono text-xs text-muted-foreground">{part.input?.query}</p>
    </ToolCall>
  );
}

type OpenIssueProps = { part: PartOf<"tool-openIssue"> } & Pick<AnswerProps, "working" | "last" | "onDecide">;

function OpenIssue({ part, working, last, onDecide }: OpenIssueProps) {
  if (part.state === "input-streaming" || part.state === "input-available") {
    return working ? (
      <ConversationDetail className="pb-3">
        <ToolCall status="running" label="Writing the issue" />
      </ConversationDetail>
    ) : null;
  }

  const id = part.approval?.id;
  const status = statusOf(part, last);
  const decide = (approved: boolean) => id && onDecide({ id, approved });
  const steps = part.state === "output-available" ? part.output.steps : [];

  return (
    <>
      <ConversationDetail keep={status === "pending"} className="pb-3">
        <ApprovalCard
          className="max-w-md"
          status={status}
          title="Open an issue on GitHub"
          description="A demo: whatever you decide, nothing is sent."
          details={{
            Repository: site.repo.replace("https://github.com/", ""),
            Title: part.input?.title ?? "",
            Body: part.input?.body ?? "",
          }}
          onApprove={() => decide(true)}
          onReject={() => decide(false)}
        />
      </ConversationDetail>
      {steps.length > 0 ? (
        <ConversationDetail className="pb-3">
          <div className="isolate max-w-md rounded-3xl bg-card p-5 shadow-md">
            <Steps
              // Stopped halfway, no step is active anymore.
              steps={working ? steps : steps.map((step) => (step.status === "active" ? { ...step, status: "pending" } : step))}
            />
          </div>
        </ConversationDetail>
      ) : null}
    </>
  );
}

function statusOf(part: PartOf<"tool-openIssue">, last: boolean): ApprovalStatus {
  if (part.state === "approval-requested") return last ? "pending" : "rejected"; // moving on is a no
  return part.approval?.approved === false ? "rejected" : "approved";
}
