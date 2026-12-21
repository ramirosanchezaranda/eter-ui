import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { ToolCall } from "./tool-call";

const meta = {
  title: "Components/ToolCall",
  component: ToolCall,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: { status: "running", label: "Searching the web" },
} satisfies Meta<typeof ToolCall>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Running: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Searching the web" })).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("Searching the web");
  },
};

export const Done: Story = {
  args: {
    status: "done",
    summary: "Found 3 sources",
    children: (
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
        <li>nextjs.org — Getting started</li>
        <li>ui.shadcn.com — Installation</li>
        <li>tailwindcss.com — Tailwind CSS v4</li>
      </ul>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Found 3 sources");
  },
};

export const Failed: Story = {
  args: { status: "error", error: "The search service didn't answer in time." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Searching the web failed");
  },
};
