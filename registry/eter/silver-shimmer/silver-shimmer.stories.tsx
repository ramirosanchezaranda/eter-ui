import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SilverShimmer } from "./silver-shimmer";

const meta = {
  title: "Motion/SilverShimmer",
  component: SilverShimmer,
  args: { children: "Thinking", className: "text-3xl font-semibold" },
} satisfies Meta<typeof SilverShimmer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnSurface: Story = {};

export const OnContrast: Story = {
  args: { on: "contrast" },
  decorators: [
    (Story) => (
      <div className="rounded-xl bg-[#1e1e1e] p-8">
        <Story />
      </div>
    ),
  ],
};
