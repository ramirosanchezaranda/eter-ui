import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Conversation, Message } from "./message";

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
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /Length: Full answer/ });
    await userEvent.click(button); // wraps around to the shortest level
    await expect(await canvas.findByText(summary)).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("Showing summary");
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
