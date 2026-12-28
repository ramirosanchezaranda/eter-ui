import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { ApprovalCard } from "./approval-card";
import { ApprovalQueue } from "./approval-queue";

const meta = {
  title: "Components/ApprovalCard",
  component: ApprovalCard,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    title: "Send the email to Dana",
    description: "It goes out from your account.",
    details: { To: "dana@example.com", Subject: "Q1 report" },
    onApprove: fn(),
    onReject: fn(),
  },
} satisfies Meta<typeof ApprovalCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Send the email to Dana" })).toBeVisible();
    await expect(canvas.getByRole("status")).toBeEmptyDOMElement();
  },
};

export const Approved: Story = {
  args: { status: "approved" },
  play: async ({ canvas }) => {
    // Nothing left to press. Testing Library doesn't know about inert, so look for it by hand.
    await expect(canvas.getByRole("button", { name: "Reject" }).closest("[inert]")).not.toBeNull();
  },
};

export const Rejected: Story = { args: { status: "rejected" } };

export const ApproveWithoutSliding: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Approve without sliding" }));
    await expect(args.onApprove).toHaveBeenCalledOnce();
    await expect(canvas.getByRole("status")).toHaveTextContent("Approved: Send the email to Dana");
    await expect(canvas.getByRole("button", { name: "Reject" }).closest("[inert]")).not.toBeNull();
  },
};

export const RejectWithTheKeyboard: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Reject" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onReject).toHaveBeenCalledOnce();
    await expect(args.onApprove).not.toHaveBeenCalled();
    await expect(canvas.getByRole("status")).toHaveTextContent("Rejected: Send the email to Dana");
    // The buttons fold away, so the card keeps the focus.
    await expect(canvas.getByRole("group", { name: "Send the email to Dana" })).toHaveFocus();
  },
};

const requests = ["Delete the branch release/2026-11", "Invite Dana to the workspace", "Publish the changelog"];

function QueueDemo() {
  const [waiting, setWaiting] = useState(requests);
  const resolve = (title: string) => setWaiting((items) => items.filter((item) => item !== title));
  return (
    <ApprovalQueue>
      {waiting.map((title) => (
        <ApprovalCard key={title} title={title} onApprove={() => resolve(title)} onReject={() => resolve(title)} />
      ))}
    </ApprovalQueue>
  );
}

export const Queue: Story = {
  render: () => <QueueDemo />,
  play: async ({ canvas }) => {
    // One card at a time.
    await expect(canvas.getByRole("group", { name: requests[0] })).toBeVisible();
    await expect(canvas.queryByRole("group", { name: requests[1] })).toBeNull();
    await expect(canvas.getByText("2 more waiting")).toBeVisible();

    canvas.getByRole("button", { name: "Approve without sliding" }).focus();
    await userEvent.keyboard("{Enter}");
    // The next card comes forward and takes the focus, so the keyboard never gets lost.
    const next = await canvas.findByRole("group", { name: requests[1] });
    await expect(next).toHaveFocus();
    await expect(canvas.getByRole("status")).toHaveTextContent(`Approved: ${requests[0]}`);
    await waitFor(() => expect(canvas.queryByRole("group", { name: requests[0] })).toBeNull());
  },
};
