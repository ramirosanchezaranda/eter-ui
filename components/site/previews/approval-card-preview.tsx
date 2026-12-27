"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { ApprovalCard } from "@/registry/eter/approval-card/approval-card";
import { ApprovalQueue } from "@/registry/eter/approval-card/approval-queue";

const requests: { id: string; title: string; details: Record<string, string> }[] = [
  { id: "branch", title: "Delete the branch release/2026-11", details: { Tool: "github.delete_branch" } },
  { id: "invite", title: "Invite Dana to the workspace", details: { Tool: "workspace.invite", Role: "Editor" } },
  { id: "publish", title: "Publish the changelog", details: { Tool: "docs.publish" } },
];

// One card on its own, and three waiting in a queue.
export function ApprovalCardPreview() {
  const [run, setRun] = useState(0);
  const [waiting, setWaiting] = useState(requests);
  const resolve = (id: string) => setWaiting((items) => items.filter((item) => item.id !== id));

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8">
      <ApprovalCard
        key={`card-${run}`}
        title="Send the email to Dana"
        description="It goes out from your account."
        details={{ To: "dana@example.com", Subject: "Q1 report" }}
      />

      <div className="flex flex-col gap-3">
        <p className="m-0 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Queue</p>
        <ApprovalQueue key={`queue-${run}`}>
          {waiting.map((request) => (
            <ApprovalCard
              key={request.id}
              title={request.title}
              details={request.details}
              onApprove={() => resolve(request.id)}
              onReject={() => resolve(request.id)}
            />
          ))}
        </ApprovalQueue>
        {waiting.length === 0 ? <p className="m-0 text-sm text-muted-foreground">Nothing left to approve.</p> : null}
      </div>

      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Slide the drop to approve. In the queue, swipe a card to the left to reject it.</span>
        <button
          type="button"
          onClick={() => {
            setWaiting(requests);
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
