import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Composer, type ComposerProps } from "./composer";

// Composer is controlled; this keeps the value in state so stories can type into it.
function Controlled(props: Omit<ComposerProps, "value" | "onValueChange"> & { initialValue?: string }) {
  const { initialValue = "", ...rest } = props;
  const [value, setValue] = useState(initialValue);
  return <Composer {...rest} value={value} onValueChange={setValue} />;
}

const meta = {
  title: "Components/Composer",
  component: Controlled,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
  args: { onSubmit: fn(), onStop: fn() },
} satisfies Meta<typeof Controlled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Send" })).toBeDisabled();
  },
};

export const WithText: Story = { args: { initialValue: "Summarize this thread in three bullets." } };

export const Submitted: Story = {
  args: { status: "submitted" },
  play: async ({ canvasElement }) => {
    // The live drop takes the grip's place while the model works.
    await expect(canvasElement.querySelector("form svg[aria-hidden]")).not.toBeNull();
  },
};

export const Streaming: Story = {
  args: { status: "streaming" },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Stop" }));
    await expect(args.onStop).toHaveBeenCalledOnce();
  },
};

export const Error: Story = {
  args: { status: "error", initialValue: "Summarize this thread." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Something went wrong");
  },
};

export const ErrorWithAReason: Story = {
  args: { status: "error", error: "Too many messages. Try again in a few minutes.", initialValue: "Summarize this thread." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Too many messages");
  },
};

export const FocusMode: Story = { args: { defaultExpanded: true } };

export const EnterSends: Story = {
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole("textbox", { name: "Message" });
    await userEvent.type(field, "First line{Shift>}{Enter}{/Shift}second line");
    await expect(args.onSubmit).not.toHaveBeenCalled();
    await expect(field).toHaveValue("First line\nsecond line");
    await userEvent.keyboard("{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledOnce();
  },
};

export const ToggleFocusMode: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Focus mode" });
    await userEvent.click(button);
    await expect(canvas.getByRole("button", { name: "Exit focus mode" })).toHaveAttribute("aria-expanded", "true");
    await userEvent.type(canvas.getByRole("textbox"), "{Escape}");
    await expect(canvas.getByRole("button", { name: "Focus mode" })).toHaveAttribute("aria-expanded", "false");
  },
};
