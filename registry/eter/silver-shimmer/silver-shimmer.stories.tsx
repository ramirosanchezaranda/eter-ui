import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SilverShimmer } from "./silver-shimmer";

const meta = {
  title: "Motion/SilverShimmer",
  component: SilverShimmer,
  args: { children: "Thinking", className: "text-3xl font-semibold" },
} satisfies Meta<typeof SilverShimmer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnLight: Story = {};

export const OnDark: Story = {
  args: { tone: "light" },
  decorators: [
    (Story) => (
      <div className="rounded-xl bg-[#1e1e1e] p-8">
        <Story />
      </div>
    ),
  ],
};
