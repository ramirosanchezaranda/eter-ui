import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "@/app/globals.css";
import { ApprovalCard } from "./approval-card";
import { ApprovalQueue } from "./approval-queue";

let container: HTMLElement;
let root: Root;

beforeEach(() => {
  container = document.body.appendChild(document.createElement("div"));
  container.style.width = "360px";
  root = createRoot(container);
});

afterEach(() => {
  root.unmount();
  container.remove();
});

const find = (selector: string) => {
  const element = container.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
};
const drop = () => find(".cursor-grab");
const label = () => find("p").textContent;

/* Drags the drop to a point of the track, from 0 (left) to 1 (right). */
async function slideTo(point: number) {
  const track = drop().parentElement!;
  await userEvent.dragAndDrop(drop(), track, {
    targetPosition: { x: track.clientWidth * point, y: track.clientHeight / 2 },
  });
}

test("letting the drop go early doesn't approve, and it springs back", async () => {
  const onApprove = vi.fn();
  root.render(<ApprovalCard title="Send the email" onApprove={onApprove} />);
  await expect.poll(label).toBe("Approval needed");

  await slideTo(0.6);
  await expect.poll(() => drop().offsetWidth).toBe(44);
  expect(onApprove).not.toHaveBeenCalled();
  expect(label()).toBe("Approval needed");
});

test("sliding the drop to the end approves, and it lands in the notch", async () => {
  const onApprove = vi.fn();
  root.render(<ApprovalCard title="Send the email" onApprove={onApprove} />);
  await expect.poll(label).toBe("Approval needed");

  await slideTo(0.97);
  await expect.poll(label).toBe("Approved");
  expect(onApprove).toHaveBeenCalledOnce();
  // The drop left the track; what's in the notch now is the sparkle.
  expect(container.querySelector(".cursor-grab")).toBeNull();
  await expect.poll(() => container.querySelector("svg.size-10"), { timeout: 3000 }).not.toBeNull();
});

test("in a queue, swiping a card to the left rejects it", async () => {
  const onReject = vi.fn();
  root.render(
    <ApprovalQueue>
      <ApprovalCard title="Delete the branch" onReject={onReject} />
    </ApprovalQueue>,
  );
  await expect.poll(label).toBe("Approval needed");

  const title = find("[id$=-title]");
  await userEvent.dragAndDrop(title, container, { sourcePosition: { x: 200, y: 10 }, targetPosition: { x: 10, y: 60 } });
  await expect.poll(() => onReject.mock.calls.length).toBe(1);
});
