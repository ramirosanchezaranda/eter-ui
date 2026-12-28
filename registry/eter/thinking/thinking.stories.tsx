import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Thinking } from "./thinking";

const thoughts = [
  "The user wants to run a Next.js app locally.",
  "They probably created it with create-next-app, so npm run dev should exist.",
  "Port 3000 is the default; mention it.",
  "Keep it short: two steps and the build check.",
];

const meta = {
  title: "Components/Thinking",
  component: Thinking,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
  args: { status: "thinking", thoughts, duration: 3 },
} satisfies Meta<typeof Thinking>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThinkingNow: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Thinking", { selector: ":not([role=status])" })).toBeVisible();
    // The moving trail is hidden from screen readers; the status says what's happening.
    await expect(canvas.getByRole("status")).toHaveTextContent("Thinking");
  },
};

export const Done: Story = {
  args: { status: "done", duration: 4 },
  play: async ({ canvas }) => {
    const line = canvas.getByRole("button", { name: /Thought for/ });
    await expect(line).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByRole("status")).toHaveTextContent("Thought for 4 seconds");
    await userEvent.click(line);
    await expect(line).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(canvas.getByText(thoughts[0])).toBeVisible());
  },
};

export const DoneOpen: Story = { args: { status: "done", duration: 4, defaultOpen: true } };
