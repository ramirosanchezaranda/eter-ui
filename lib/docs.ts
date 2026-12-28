export type ComponentSpec = {
  /** A complete example, with its imports. */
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
      usage: `import { Conversation } from "@/components/eter/message/conversation";
import { Message } from "@/components/eter/message/message";

<Conversation zoomable>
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
        "Three levels: summary, steps, full answer. A message only offers the levels it has content for, and keeps its width in all of them, so the button stays where it was.",
        "Versions: regenerated answers, one at a time, inside <Versions>.",
        "Whole conversation: with zoomable, every answer changes at once and questions shrink to one line.",
        "Details: reasoning, tool calls and sources inside <ConversationDetail> go away in a summary.",
      ],
      motion: [
        "Enters with a spring pop and a short blur fade.",
        "Streamed words fade in from a light blur, and the drop waits at the end as the cursor.",
        "When the answer ends, the drop flies into the notch and becomes the level button.",
        "Versions slide sideways with elastic edges; the active dot stretches as you pull.",
        "Switching levels crossfades the text and springs the height (Soft).",
        "When the whole conversation switches, the cards take their new shape at once and each drop flies to its new notch.",
        "While you pinch, the card gives a little under your fingers, 6% at most, then springs back (Snappy).",
      ],
      gesture: {
        name: "Pinch to summarize: in for a shorter answer, out for a longer one. With one finger on each of two answers, the whole conversation changes. Swipe sideways between versions.",
        alternative: "The orange button in the notch cycles the levels (1, 2, 3, − and + with the message focused), and the buttons above the conversation change them all. Arrows move between versions.",
      },
      accessibility: [
        "Level changes are announced in a polite live region.",
        "While streaming, the message is aria-busy, so screen readers wait for the full text.",
        "The summary comes from the model with the answer, so pinching never waits on a request.",
        "Inside a zoomable conversation, pinching changes the answers and not the page's zoom. The page still zooms from anywhere else.",
        "With reduced motion, everything switches without animation.",
      ],
    },
  },
  {
    slug: "message-actions",
    title: "Message Actions",
    description: "What you can do with an answer: one drop that splits into several.",
    section: "Components",
    component: {
      usage: `import { Copy, RotateCcw } from "lucide-react";
import { MessageActions } from "@/components/eter/message-actions/message-actions";

<MessageActions
  actions={[
    { label: "Copy", icon: Copy, onSelect: copy, done: "Copied" },
    { label: "Try again", icon: RotateCcw, onSelect: regenerate },
  ]}
/>`,
      states: [
        "Together: one drop, so a long conversation stays quiet.",
        "Split: one drop per action.",
        "Done: a check takes the icon's place for a moment.",
      ],
      motion: [
        "The drops come out one from another, joined by a neck that thins until it breaks (Drop, the bounciest spring).",
        "They touch again as they bounce back, like water.",
        "Gathering has no bounce: past the button they would come out on the other side.",
      ],
      accessibility: [
        "The button uses aria-expanded; while the drops are together they can't be reached.",
        "Escape gathers them and gives the focus back to the button.",
        "Icons have a text label and a tooltip, and results are announced: \"Copied\".",
      ],
    },
  },
  {
    slug: "composer",
    title: "Composer",
    description: "The input where people write to the model, with send and stop.",
    section: "Components",
    component: {
      usage: `import { useChat } from "@ai-sdk/react";
import { useState } from "react";
import { Composer } from "@/components/eter/composer/composer";

const { status, sendMessage, stop } = useChat();
const [input, setInput] = useState("");

<Composer
  value={input}
  onValueChange={setInput}
  onSubmit={() => {
    sendMessage({ text: input });
    setInput("");
  }}
  onStop={stop}
  status={status}
/>`,
      states: [
        "Empty: send is disabled and small.",
        "With text: a hole opens and the send button springs into it.",
        "Submitted and streaming: send turns into stop.",
        "Error: a message under the field, with your reason if you have one, and send works again to retry.",
        "Focus mode: a taller field for long prompts.",
      ],
      motion: [
        "The hole opens with the Soft spring; the button follows with Snappy.",
        "While the model works, the live drop takes the grip's place: thinking while it waits, pulsing while it writes.",
        "Stretching the grip follows your finger with rubber-band resistance, then springs back (Elastic).",
        "The field grows with the text, up to a limit, then scrolls.",
      ],
      gesture: {
        name: "Pull the grip down to enter focus mode, up to leave it.",
        alternative: "The expand button next to the grip, and Escape to leave.",
      },
      accessibility: [
        "Enter sends; Shift + Enter, or Enter while composing with an IME, adds a new line.",
        "Send and stop are real buttons with text labels.",
        "Errors are announced with role=\"alert\" and linked to the field.",
        "The focus ring wraps the whole composer when the field has focus.",
      ],
    },
  },
  {
    slug: "thinking",
    title: "Thinking",
    description: "Shows the model reasoning as a trail of thoughts, then folds it into one line.",
    section: "Components",
    component: {
      usage: `import { Thinking } from "@/components/eter/thinking/thinking";

const reasoning = message.parts.filter((part) => part.type === "reasoning");

<Thinking
  status={reasoning.at(-1)?.state === "streaming" ? "thinking" : "done"}
  // One thought per line.
  thoughts={reasoning.flatMap((part) => part.text.split("\\n")).filter(Boolean)}
/>`,
      states: [
        "Thinking: the drop thinks in the notch, \"Thinking\" shimmers in silver and the seconds roll.",
        "Each new thought arrives sharp; the last three stay, older ones rise, shrink and blur away.",
        "Done: the trail folds into the notch, the drop becomes eterCore's sparkle ✦, and one line remains: \"Thought for 4s\".",
        "Open: the full reasoning, behind that line.",
      ],
      motion: [
        "New thoughts rise from a light blur (Soft spring); older ones step back in opacity, scale and blur.",
        "The fold: the trail shrinks into the drop in the notch while the card's height springs down.",
        "Seconds roll like a counter.",
      ],
      gesture: {
        name: "Pull the \"Thought for\" line down to open the reasoning, up to close it.",
        alternative: "The line is a button: tap it, or press Enter or Space.",
      },
      accessibility: [
        "The moving trail is hidden from screen readers; a status says \"Thinking\", then \"Thought for 4 seconds\".",
        "The line uses aria-expanded and aria-controls.",
        "With reduced motion: thoughts change in place, with no fold and no counter roll.",
      ],
    },
  },
  {
    slug: "steps",
    title: "Steps",
    description: "An agent's steps on a rail. Each finished step sends a drop down to the next one.",
    section: "Components",
    component: {
      usage: `import { Steps } from "@/components/eter/steps/steps";

<Steps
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
      usage: `import { ToolCall } from "@/components/eter/tool-call/tool-call";

<ToolCall
  status={
    part.state === "output-available" ? "done" : part.state === "output-error" ? "error" : "running"
  }
  label="Searching the web"
  summary="Found 3 sources"
  error={part.errorText}
>
  {/* The result: it shows when the call is done. */}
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
      usage: `import { useChat } from "@ai-sdk/react";
import { lastAssistantMessageIsCompleteWithApprovalResponses } from "ai";
import { ApprovalCard } from "@/components/eter/approval-card/approval-card";

const { addToolApprovalResponse } = useChat({
  // Once the person decides, the server carries on.
  sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
});

<ApprovalCard
  title="Send the email to Dana"
  details={{ To: part.input.to, Subject: part.input.subject }}
  onApprove={() => addToolApprovalResponse({ id: part.approval.id, approved: true })}
  onReject={() => addToolApprovalResponse({ id: part.approval.id, approved: false })}
/>`,
      states: [
        "Pending: an empty ring waits in the notch, and the drop waits on the track.",
        "Approved: the drop is in the notch, as eterCore's sparkle ✦, and the controls fold away.",
        "Rejected: the title is crossed out and the notch shows an X.",
        "Queue: several cards inside <ApprovalQueue>, one at a time. Take a card out of the list when it's decided and the next one steps forward.",
      ],
      motion: [
        "Enters with a spring pop and a short blur fade. In a queue it steps forward from behind the last one.",
        "The drop stretches like liquid from where it rests to your finger. Let go early and it springs back (Elastic).",
        "Past 80% the arrow becomes a check; let go and the drop flies into the notch (Soft).",
        "In a queue, a rejected card leaves to the left, tilting as you pull it.",
      ],
      gesture: {
        name: "Slide the drop to approve (80% of the track). In a queue, swipe the card to the left to reject it.",
        alternative: "\"Approve without sliding\" and \"Reject\" are always visible.",
      },
      accessibility: [
        "The slider is a shortcut for pointers, hidden from screen readers. The two buttons do the same (WCAG 2.5.7).",
        "Swiping only rejects. Approving always takes the slider or its button, so it can't happen by accident.",
        "If a call interrupts the slide, the drop goes back. Only letting go of it approves.",
        "The result is announced: \"Approved: Send the email to Dana\".",
        "When the buttons fold away, the card keeps the focus. In a queue, the next card takes it.",
        "With reduced motion: no flight, no fold and no tilt; the card just changes.",
      ],
    },
  },
  {
    slug: "sources",
    title: "Sources",
    description: "The links behind an answer. Pull one until it breaks off and it stays as a card.",
    section: "Components",
    component: {
      usage: `import { Sources } from "@/components/eter/sources/sources";

const links = message.parts.filter((part) => part.type === "source-url");

<Sources
  items={links.map(({ url, title }) => ({ url, title }))}
  loading={status === "submitted"}
/>`,
      states: [
        "Loading: \"Finding sources\" in silver, over empty chips.",
        "Chips: a number and the site's name, or the title when several come from the same site. With more than five, the rest wait behind \"+3\".",
        "List: titles, and a pin on each one.",
        "Pinned: a card above the rest, with a line from the page.",
      ],
      motion: [
        "Sources arrive one after another from a light blur, with their drops still orange, and cool down.",
        "A pulled source stretches like a drop: the neck gets thinner until it breaks. Let go before that and it bounces back (Drop, the bounciest spring).",
        "The drop that broke off flies into the card's notch and becomes its button. Unpin it and it flies back.",
        "Chips stretch into rows when the list opens (Soft).",
      ],
      gesture: {
        name: "Pull a source until it breaks off to pin it.",
        alternative: "Open the list: each source has a pin button.",
      },
      accessibility: [
        "Each source is a real link with its site's name, and says it opens in a new tab.",
        "A pull never opens the link, and a tap never pins it.",
        "Pin buttons use aria-pressed, and the change is announced: \"Pinned nextjs.org\".",
        "When a card is unpinned, the focus goes back to the list's button.",
        "The neck is drawn as an SVG path, not with a \"gooey\" filter, so it stays smooth on slow phones.",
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
