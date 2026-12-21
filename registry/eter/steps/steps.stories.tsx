import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { Steps } from "./steps";

const meta = {
  title: "Components/Steps",
  component: Steps,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md rounded-3xl bg-card p-6 shadow-md">
        <Story />
      </div>
    ),
  ],
  args: {
    steps: [
      { label: "Read the request", detail: "A book tracker with ratings", status: "done" },
      { label: "Draft the schema", detail: "books, authors, reading_log", status: "done" },
      { label: "Write the migration", status: "active" },
      { label: "Seed sample data", status: "pending" },
    ],
  },
} satisfies Meta<typeof Steps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InProgress: Story = {
  play: async ({ canvas }) => {
    // Status is in the text, not only in color.
    await expect(canvas.getByText("(in progress)")).toBeInTheDocument();
    await expect(canvas.getByText("Write the migration").closest("li")).toHaveAttribute("aria-current", "step");
  },
};

export const AllDone: Story = {
  args: {
    steps: [
      { label: "Read the request", status: "done" },
      { label: "Draft the schema", status: "done" },
      { label: "Write the migration", status: "done" },
    ],
  },
};
