"use client";

import { Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { Message } from "@/registry/eter/message/message";
import { MessageActions } from "@/registry/eter/message-actions/message-actions";

const answers = [
  "Run the shadcn CLI with the component's URL. The code lands in your project, so you can change any line.",
  "Use npx shadcn add with the component's registry URL. From there it's a file like any other.",
];

export function MessageActionsPreview() {
  const [version, setVersion] = useState(0);
  const answer = answers[version % answers.length];

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <Message key={version} role="assistant" className="max-w-full">
        {answer}
      </Message>
      <MessageActions
        actions={[
          { label: "Copy", icon: Copy, done: "Copied", onSelect: () => navigator.clipboard?.writeText(answer) },
          { label: "Try again", icon: RotateCcw, onSelect: () => setVersion((value) => value + 1) },
          { label: "Good answer", icon: ThumbsUp, done: "Thanks", onSelect: () => {} },
          { label: "Bad answer", icon: ThumbsDown, done: "Thanks, noted", onSelect: () => {} },
        ]}
      />
    </div>
  );
}
