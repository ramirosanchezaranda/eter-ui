import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import { RollingNumber } from "./rolling-number";

const meta = {
  title: "Motion/RollingNumber",
  component: RollingNumber,
  args: { value: 1284, className: "text-4xl font-semibold" },
} satisfies Meta<typeof RollingNumber>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Formatted: Story = {
  args: {
    value: 0.42,
    format: (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value),
  },
};

function Counter() {
  const [value, setValue] = useState(9);
  return (
    <div className="flex items-center gap-4">
      <RollingNumber value={value} className="text-4xl font-semibold" />
      <button type="button" onClick={() => setValue((current) => current + 1)} className="rounded-full bg-card px-4 py-2 shadow-sm">
        Add one
      </button>
    </div>
  );
}

export const Rolls: Story = {
  render: () => <Counter />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add one" }));
    // Screen readers read the plain value, not the columns.
    await expect(canvas.getByText("10", { selector: ".sr-only" })).toBeInTheDocument();
  },
};
