"use client";

import { getDoc } from "@/lib/docs";
import { site } from "@/lib/site";
import { ApprovalCard } from "@/registry/eter/approval-card/approval-card";
import { Conversation } from "@/registry/eter/message/conversation";
import { Message } from "@/registry/eter/message/message";
import { Sources } from "@/registry/eter/sources/sources";

const answer = `It gets shorter: first its steps, then one line. Spread your fingers and it all comes back. Without a touch screen, press the orange button.

It never waits, because the model writes the short versions together with the answer.`;

const sources = ["message", "principles"].map((slug) => {
  const doc = getDoc(slug)!;
  return { url: `${site.url}/docs/${slug}`, title: doc.title, snippet: doc.description };
});

/* A few pieces of a conversation, to touch without leaving the home page. */
export function Showcase() {
  return (
    <div className="grid items-start gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Conversation>
          <Message role="user">What happens if I pinch this answer?</Message>
          <Message
            role="assistant"
            summary="It gets shorter, like this. Spread your fingers to open it."
            details={["Pinch: only its steps are left", "Pinch again: one line", "Spread your fingers: it all comes back"]}
          >
            {answer}
          </Message>
        </Conversation>
        <Sources items={sources} />
      </div>
      <ApprovalCard
        title="Publish version 1.0"
        description="The release goes out to everyone."
        details={{ Tool: "github.create_release", Tag: "v1.0.0", Notes: "First stable version" }}
      />
    </div>
  );
}
