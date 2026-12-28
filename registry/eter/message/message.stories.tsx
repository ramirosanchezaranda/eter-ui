import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Conversation, ConversationDetail } from "./conversation";
import { Message } from "./message";
import { Versions } from "./versions";

const answer =
  "Start the dev server with npm run dev, then open localhost:3000. Edit app/page.tsx and the page reloads by itself. When you are ready, run npm run build to check the production build.";
const steps = ["Run npm run dev", "Open localhost:3000", "Edit app/page.tsx", "Run npm run build before shipping"];
const summary = "Run the dev server, edit the page, then build.";

const meta = {
  title: "Components/Message",
  component: Message,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
  args: { role: "assistant", children: answer, summary, details: steps },
} satisfies Meta<typeof Message>;

export default meta;
type Story = StoryObj<typeof meta>;

export const User: Story = {
  args: { role: "user", children: "How do I run a Next.js app locally?" },
};

export const Assistant: Story = {};

export const Steps: Story = { args: { defaultLevel: "steps" } };

export const Summary: Story = { args: { defaultLevel: "summary" } };

export const WithoutLevels: Story = {
  args: { summary: undefined, details: undefined },
  play: async ({ canvas }) => {
    // Nothing to switch between: no button, not focusable.
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

export const SwitchWithTheButton: Story = {
  render: (args) => (
    <Conversation>
      <Message {...args} />
    </Conversation>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByRole("article");
    const width = card.offsetWidth;
    const button = canvas.getByRole("button", { name: /Length: Full answer/ });
    await userEvent.click(button); // wraps around to the shortest level
    await expect(await canvas.findByText(summary)).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("Showing summary");
    // Less text, same width: the button is still under the pointer, to press it again.
    await expect(card.offsetWidth).toBe(width);
  },
};

export const SwitchWithTheKeyboard: Story = {
  play: async ({ canvas }) => {
    const message = canvas.getByRole("article");
    message.focus();
    await userEvent.keyboard("2");
    await expect(await canvas.findByText(steps[0])).toBeVisible();
    await userEvent.keyboard("-");
    await expect(await canvas.findByText(summary)).toBeVisible();
    await userEvent.keyboard("3");
    await waitFor(() => expect(canvas.queryByText(summary)).toBeNull());
  },
};

function StreamingDemo() {
  const words = answer.split(" ");
  const [count, setCount] = useState(1);
  useEffect(() => {
    if (count >= words.length) return;
    const timeout = setTimeout(() => setCount((value) => value + 1), 70);
    return () => clearTimeout(timeout);
  }, [count, words.length]);
  const done = count >= words.length;

  return (
    <Conversation>
      <Message role="user">How do I run a Next.js app locally?</Message>
      <Message role="assistant" streaming={!done} summary={summary} details={steps}>
        {words.slice(0, count).join(" ")}
      </Message>
    </Conversation>
  );
}

export const Streaming: Story = {
  render: () => <StreamingDemo />,
};

export const StreamingKeepsTheNotchEmpty: Story = {
  args: { streaming: true },
  play: async ({ canvas, canvasElement }) => {
    // The drop is the cursor at the end of the text; the button arrives when streaming ends.
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvasElement.querySelector("p span[aria-hidden]")).not.toBeNull();
  },
};

export const TheSummaryComesLater: Story = {
  render: function TheSummaryComesLater() {
    const [ready, setReady] = useState(false);
    useEffect(() => {
      const timeout = setTimeout(() => setReady(true), 400);
      return () => clearTimeout(timeout);
    }, []);
    return (
      <Message role="assistant" streaming={!ready} summary={ready ? summary : ""}>
        {answer}
      </Message>
    );
  },
  play: async ({ canvas }) => {
    // The same card all along: only the button is new.
    const message = canvas.getByRole("article");
    await expect(canvas.getByText("Full answer")).toBeVisible();
    await expect(await canvas.findByRole("button", { name: /Length: Full answer/ })).toBeVisible();
    await expect(canvas.getByRole("article")).toBe(message);
  },
};

const regenerated = [
  "Run npm run dev and open localhost:3000.",
  "Start the dev server with npm run dev. Then open localhost:3000 in your browser.",
  "Use npm run dev. The app runs at localhost:3000 and reloads when you edit a file.",
];

export const WithVersions: Story = {
  render: () => (
    <Versions>
      {regenerated.map((text) => (
        <Message key={text} role="assistant">
          {text}
        </Message>
      ))}
    </Versions>
  ),
  play: async ({ canvas }) => {
    // Starts on the newest version.
    await expect(canvas.getByText("3/3")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Next version" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Previous version" }));
    await expect(await canvas.findByText(regenerated[1])).toBeVisible();
    await expect(canvas.getByText("Version 2 of 3")).toHaveAttribute("role", "status");
  },
};

export const WholeConversation: Story = {
  render: () => (
    <Conversation zoomable>
      <Message role="user">How do I run a Next.js app locally?</Message>
      <Message role="assistant" summary={summary} details={steps}>
        {answer}
      </Message>
      <Message role="user">And how do I ship it?</Message>
      <Message role="assistant" summary="Push it to Vercel.">
        Connect the repository to Vercel. Every push builds a preview, and main goes to production.
      </Message>
    </Conversation>
  ),
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole("article");
    await userEvent.click(canvas.getByRole("button", { name: "Summary" }));
    await expect(first).toHaveAccessibleName("Assistant message, summary");
    await expect(second).toHaveAccessibleName("Assistant message, summary");
    await expect(canvas.getByText("Whole conversation: summary")).toHaveAttribute("role", "status");

    // A message can still go its own way.
    second.focus();
    await userEvent.keyboard("3");
    await expect(first).toHaveAccessibleName("Assistant message, summary");
    await expect(second).toHaveAccessibleName("Assistant message, full answer");

    // The second one has no steps, so it stays on the full answer.
    await userEvent.click(canvas.getByRole("button", { name: "Steps" }));
    await expect(first).toHaveAccessibleName("Assistant message, steps");
    await expect(second).toHaveAccessibleName("Assistant message, full answer");
  },
};

export const DetailsGoAway: Story = {
  render: () => (
    <Conversation zoomable>
      <Message role="user">How do I run a Next.js app locally?</Message>
      <div className="flex flex-col gap-3">
        <ConversationDetail>
          <p className="m-0 w-fit rounded-full bg-card px-4 py-2 text-sm shadow-sm">Found 3 pages</p>
        </ConversationDetail>
        <ConversationDetail keep>
          <p className="m-0 w-fit rounded-full bg-card px-4 py-2 text-sm shadow-sm">Waiting for you</p>
        </ConversationDetail>
        <Message role="assistant" summary={summary} details={steps}>
          {answer}
        </Message>
      </div>
    </Conversation>
  ),
  play: async ({ canvas }) => {
    const found = canvas.getByText("Found 3 pages");
    await userEvent.click(canvas.getByRole("button", { name: "Summary" }));
    await expect(found).not.toBeVisible();
    await expect(canvas.getByText("Waiting for you")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Full answer" }));
    await expect(found).toBeVisible();
  },
};
