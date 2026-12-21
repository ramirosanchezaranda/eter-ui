import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowUpRight } from "lucide-react";
import { expect } from "storybook/test";
import { Notched } from "./notched";

const meta = {
  title: "Primitives/Notched",
  component: Notched,
  args: {
    className: "w-80 p-6",
    children: (
      <>
        <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Notched</p>
        <p className="mt-2 pr-16 text-lg font-semibold">A surface with a corner cut out.</p>
      </>
    ),
  },
} satisfies Meta<typeof Notched>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithButton: Story = {
  args: {
    children: (
      <>
        <a
          href="#docs"
          className="absolute top-1.5 right-1.5 grid size-[60px] place-items-center rounded-full bg-brand text-brand-foreground shadow-brand"
        >
          <ArrowUpRight aria-hidden className="size-5" />
          <span className="sr-only">Read the docs</span>
        </a>
        <p className="pr-16 text-lg font-semibold">The button sits in the notch.</p>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Read the docs" })).toBeVisible();
  },
};

export const SmallNotch: Story = {
  args: { className: "w-80 p-6 [--notch-n:48px] [--notch-r:16px]" },
};
