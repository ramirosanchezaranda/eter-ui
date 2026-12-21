export type Status = "planned" | "in-progress" | "ready";

export type ComponentSpec = {
  status: Status;
  usage: string;
  states: string[];
  motion: string[];
  gesture?: { name: string; alternative: string };
  accessibility: string[];
};

export type Doc = {
  slug: string;
  title: string;
  description: string;
  section: "Getting started" | "Components";
  component?: ComponentSpec;
};

export const docs: Doc[] = [
  {
    slug: "introduction",
    title: "Introduction",
    description: "What eter-ui is, and why it exists.",
    section: "Getting started",
  },
  {
    slug: "installation",
    title: "Installation",
    description: "Add eter-ui components to your project with the shadcn CLI.",
    section: "Getting started",
  },
  {
    slug: "principles",
    title: "Principles",
    description: "Shape, motion, blur and gestures: the rules every component follows.",
    section: "Getting started",
  },
  {
    slug: "motion",
    title: "Motion",
    description: "The live drop, rolling numbers and the silver shimmer, built from eterCore's identity.",
    section: "Getting started",
  },
  {
    slug: "theming",
    title: "Theming",
    description: "Colors, elevation, type and radius, as CSS variables.",
    section: "Getting started",
  },
  {
    slug: "message",
    title: "Message",
    description: "A chat message. Pinch it to switch between the full answer, its steps and a summary.",
    section: "Components",
    component: {
      status: "in-progress",
      usage: `<Conversation>
  <Message role="user">{question}</Message>
  <Message
    role="assistant"
    summary={summary}
    details={steps}
    streaming={status === "streaming"}
  >
    {text}
  </Message>
</Conversation>`,
      states: [
        "User and assistant roles.",
        "Streaming: words arrive one by one. Levels unlock when the answer is complete.",
        "Three levels: summary, steps, full answer. A message only offers the levels it has content for.",
      ],
      motion: [
        "Enters with a spring pop and a short blur fade.",
        "Streamed words fade in from a light blur.",
        "Switching levels crossfades the text and springs the height (Soft).",
      ],
      gesture: {
        name: "Pinch to summarize: pinch in for a shorter level, out for a longer one. On a trackpad, pinch works too.",
        alternative: "The orange button in the notch cycles the levels. With the message focused: 1, 2, 3, or − and +.",
      },
      accessibility: [
        "Level changes are announced in a polite live region.",
        "While streaming, the message is aria-busy, so screen readers wait for the full text.",
        "The summary comes from the model with the answer, so pinching never waits on a request.",
        "With reduced motion, everything switches without animation.",
      ],
    },
  },
  {
    slug: "composer",
    title: "Composer",
    description: "The input where people write to the model, with send and stop.",
    section: "Components",
    component: {
      status: "planned",
      usage: `<Composer
  value={input}
  onValueChange={setInput}
  onSubmit={sendMessage}
  onStop={stop}
  status={status} // from useChat
/>`,
      states: [
        "Empty, with text, submitting, streaming (send turns into stop), error.",
        "Focus mode: a taller input for long prompts.",
      ],
      motion: [
        "The notch around the send button opens when there is text.",
        "Send turns into stop with the Snappy spring.",
      ],
      gesture: {
        name: "Stretch from the corner to enter focus mode.",
        alternative: "An expand button, reachable with Tab.",
      },
      accessibility: [
        "Enter sends, Shift + Enter adds a new line.",
        "The send button has a text label for screen readers.",
        "Stop is a real button, not only an icon change.",
      ],
    },
  },
  {
    slug: "thinking",
    title: "Thinking",
    description: "Shows that the model is reasoning, and lets people open the reasoning.",
    section: "Components",
    component: {
      status: "planned",
      usage: `<Thinking state={state} duration={seconds}>
  {reasoning}
</Thinking>`,
      states: [
        "Thinking: a breathing drop while the model works.",
        "Done: \"Thought for 4s\".",
        "Collapsed and expanded.",
      ],
      motion: [
        "Enters with a spring pop.",
        "The drop breathes in a slow loop; the loop stops with reduced motion.",
      ],
      gesture: {
        name: "Pull the tab down to open the reasoning.",
        alternative: "The tab is a button: click it, or press Enter or Space.",
      },
      accessibility: [
        "The trigger uses aria-expanded and aria-controls.",
        "While thinking, the status is announced once, not on every frame.",
      ],
    },
  },
  {
    slug: "steps",
    title: "Steps",
    description: "An agent's steps on a rail. Each finished step sends a drop down to the next one.",
    section: "Components",
    component: {
      status: "in-progress",
      usage: `<Steps
  steps={[
    { label: "Draft the schema", status: "done" },
    { label: "Write the migration", status: "active" },
    { label: "Seed sample data", status: "pending" },
  ]}
/>`,
      states: ["Done, active (the node breathes) and pending (hollow, muted)."],
      motion: [
        "The rail is a contour line, like the ones in eterCore's logo.",
        "When a step completes, its node spills a ring of orange.",
        "A drop runs down the line to the next step, filling it with orange on the way (eterCore's reveal curve).",
      ],
      accessibility: [
        "Status is in the text, not only in color: each step says done, in progress or pending.",
        "The active step has aria-current=\"step\".",
        "With reduced motion: no spill, no traveling drop, no breathing.",
      ],
    },
  },
  {
    slug: "tool-call",
    title: "Tool Call",
    description: "A tool call that starts as a pill and stretches into a card when results arrive.",
    section: "Components",
    component: {
      status: "in-progress",
      usage: `<ToolCall
  status={part.state === "output-available" ? "done" : "running"}
  label="Searching the web"
  summary="Found 3 sources"
>
  <SourceList sources={part.output} />
</ToolCall>`,
      states: ["Running: a pill with the drop thinking and the label in silver.", "Done: a card with the result.", "Error: the pill shakes and says why."],
      motion: [
        "The pill's shape and size spring into a card (Soft).",
        "The result is uncovered with eterCore's reveal wipe.",
        "A failure shakes once, like a short no.",
      ],
      accessibility: [
        "A status announces what's happening, the summary when done, and the failure.",
        "Failure is in the text and an icon, not only in color.",
        "With reduced motion: no morph, no wipe, no shake.",
      ],
    },
  },
  {
    slug: "approval-card",
    title: "Approval Card",
    description: "Asks a person to approve an action before an agent runs it.",
    section: "Components",
    component: {
      status: "planned",
      usage: `<ApprovalCard
  title="Send the email to Dana"
  description="Subject: Q1 report"
  onApprove={approve}
  onReject={reject}
/>`,
      states: ["Pending, approved, rejected.", "Several cards waiting in a queue."],
      motion: [
        "Enters with a spring pop and a short blur fade.",
        "The slider springs back with the Elastic spring if released early.",
      ],
      gesture: {
        name: "Slide to approve (80% of the track). Swipe a card away to reject it in a queue.",
        alternative: "\"Approve without sliding\" and \"Reject\" buttons are always visible.",
      },
      accessibility: [
        "The slider is not the only way to approve (WCAG 2.5.7).",
        "The result is announced: \"Approved\" or \"Rejected\".",
      ],
    },
  },
  {
    slug: "sources",
    title: "Sources",
    description: "The links the model used for an answer.",
    section: "Components",
    component: {
      status: "planned",
      usage: `<Sources items={sources} />`,
      states: ["Loading (skeleton), collapsed chips, expanded list, pinned source."],
      motion: ["Sources fade in from a light blur, one after another."],
      gesture: {
        name: "Stretch a source to pin it above the answer.",
        alternative: "A pin button on each source.",
      },
      accessibility: [
        "Each source is a real link with its site name.",
        "External links say they open in a new tab.",
      ],
    },
  },
];

export function getDoc(slug: string) {
  return docs.find((doc) => doc.slug === slug);
}

export function getSections() {
  const sections = new Map<Doc["section"], Doc[]>();
  for (const doc of docs) {
    sections.set(doc.section, [...(sections.get(doc.section) ?? []), doc]);
  }
  return [...sections.entries()].map(([title, items]) => ({ title, items }));
}

export function getNeighbors(slug: string) {
  const index = docs.findIndex((doc) => doc.slug === slug);
  return {
    previous: index > 0 ? docs[index - 1] : undefined,
    next: index >= 0 && index < docs.length - 1 ? docs[index + 1] : undefined,
  };
}

export const statusLabel: Record<Status, string> = {
  planned: "Planned",
  "in-progress": "In progress",
  ready: "Ready",
};
