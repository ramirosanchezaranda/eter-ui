import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { expect, fn, userEvent } from "storybook/test";
import { MessageActions } from "./message-actions";

const copy = fn();

const meta = {
  title: "Components/MessageActions",
  component: MessageActions,
  parameters: { layout: "padded" },
  args: {
    actions: [
      { label: "Copy", icon: Copy, onSelect: copy, done: "Copied" },
      { label: "Try again", icon: RotateCcw, onSelect: fn() },
      { label: "Good answer", icon: ThumbsUp, onSelect: fn() },
      { label: "Bad answer", icon: ThumbsDown, onSelect: fn() },
    ],
  },
} satisfies Meta<typeof MessageActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Together: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Message actions" })).toHaveAttribute("aria-expanded", "false");
    // Testing Library doesn't know about inert, so look for it by hand.
    await expect(canvas.getByRole("button", { name: "Copy" }).closest("[inert]")).not.toBeNull();
  },
};

export const Split: Story = { args: { defaultOpen: true } };

export const Copying: Story = {
  args: { defaultOpen: true },
  play: async ({ canvas }) => {
    copy.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Copy" }));
    await expect(copy).toHaveBeenCalledOnce();
    await expect(canvas.getByRole("status")).toHaveTextContent("Copied");
  },
};

export const WithTheKeyboard: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Message actions" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Copy" })).toHaveFocus();
    // Escape gathers the drops and gives the focus back.
    await userEvent.keyboard("{Escape}");
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute("aria-expanded", "false");
  },
};
