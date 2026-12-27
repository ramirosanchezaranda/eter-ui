import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Sources, type Source } from "./sources";

const items: Source[] = [
  {
    url: "https://nextjs.org/docs/app/getting-started/installation",
    title: "Installation",
    snippet: "How to create a new Next.js application, with the App Router and TypeScript.",
  },
  { url: "https://ui.shadcn.com/docs/registry", title: "Registry introduction" },
  { url: "https://www.w3.org/TR/WCAG22/", title: "Web Content Accessibility Guidelines 2.2" },
];

const meta = {
  title: "Components/Sources",
  component: Sources,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: { items, onPinnedChange: fn() },
} satisfies Meta<typeof Sources>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  args: { items: [], loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Sources" })).toHaveAttribute("aria-busy", "true");
    await expect(canvas.getByRole("status")).toHaveTextContent("Finding sources");
  },
};

export const Chips: Story = {
  play: async ({ canvas }) => {
    // Real links, named after their site.
    const link = canvas.getByRole("link", { name: /nextjs\.org.*opens in a new tab/ });
    await expect(link).toHaveAttribute("href", items[0].url);
    await expect(canvas.getByText("w3.org")).toBeVisible(); // without the www
  },
};

export const SameSite: Story = {
  args: {
    items: [
      { url: "https://eter-ui.vercel.app/docs/installation", title: "Installation" },
      { url: "https://eter-ui.vercel.app/docs/theming", title: "Theming" },
      { url: "https://www.w3.org/TR/WCAG22/", title: "Web Content Accessibility Guidelines 2.2" },
    ],
  },
  play: async ({ canvas }) => {
    // Two chips with the same name wouldn't say much, so those two go by their titles.
    await expect(canvas.getByRole("link", { name: /Installation/ })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Theming/ })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /w3\.org/ })).toBeVisible();
  },
};

export const List: Story = { args: { defaultOpen: true } };

export const Pinned: Story = {
  args: { pinned: [items[0].url] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toHaveTextContent("How to create a new Next.js application");
  },
};

export const ManySources: Story = {
  args: {
    items: Array.from({ length: 9 }, (_, index) => ({ url: `https://site-${index + 1}.example`, title: `Page ${index + 1}` })),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(4);
    await userEvent.click(canvas.getByRole("button", { name: "+5 more sources" }));
    await expect(canvas.getAllByRole("link")).toHaveLength(9);
  },
};

export const PinWithTheKeyboard: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "3 sources" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab(); // the link
    await userEvent.tab(); // its pin
    await userEvent.keyboard("{Enter}");
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith([items[0].url]);
    await expect(canvas.getByRole("status")).toHaveTextContent("Pinned nextjs.org");

    // The card takes its button away when it leaves, so the focus goes back to the list's button.
    await userEvent.click(canvas.getByRole("button", { name: "Unpin nextjs.org" }));
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith([]);
    await expect(canvas.getByRole("button", { name: "3 sources" })).toHaveFocus();
    await waitFor(() => expect(canvas.queryByRole("article")).toBeNull());
  },
};
