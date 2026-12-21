import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { LiveDrop } from "./live-drop";

const meta = {
  title: "Motion/LiveDrop",
  component: LiveDrop,
  args: { className: "size-24" },
} satisfies Meta<typeof LiveDrop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = { args: { state: "idle" } };
export const Thinking: Story = { args: { state: "thinking" } };
export const Listening: Story = { args: { state: "listening" } };
export const Speaking: Story = { args: { state: "speaking" } };
export const SpeakingWithLevel: Story = { args: { state: "speaking", level: 0.6 } };
export const Done: Story = { args: { state: "done" } };

export const Decorative: Story = {
  play: async ({ canvasElement }) => {
    // Without a label it's hidden from screen readers.
    await expect(canvasElement.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  },
};

export const WithLabel: Story = {
  args: { state: "thinking", label: "Assistant is thinking" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Assistant is thinking" })).toBeVisible();
  },
};
