import type { ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import "@/app/globals.css";
import { middle, swipe, wait } from "@/lib/testing/touch";
import { ApprovalCard } from "./approval-card/approval-card";
import { ApprovalQueue } from "./approval-card/approval-queue";
import { Composer } from "./composer/composer";
import { Message } from "./message/message";
import { Versions } from "./message/versions";
import { Sources } from "./sources/sources";
import { Thinking } from "./thinking/thinking";

/*
 * A call or a gesture of the phone can take the finger away. The browser says it with
 * pointercancel and not with pointerup: nobody let go, so nothing gets decided. In
 * ApprovalCard that's the difference between an accident and a yes.
 *
 * Each test does the whole gesture twice: interrupted, nothing happens; finished, it does.
 */
let container: HTMLElement;
let root: Root;

beforeEach(() => {
  container = document.body.appendChild(document.createElement("div"));
  container.style.cssText = "width: 360px; padding: 20px 0";
  root = createRoot(container);
});

afterEach(() => {
  root.unmount();
  container.remove();
});

async function show(component: ReactNode, selector: string) {
  root.render(component);
  await expect.poll(() => container.querySelector(selector)).not.toBeNull();
  await wait(600); // it's still coming in
  return () => container.querySelector<HTMLElement>(selector)!;
}

async function gesture(target: () => Element, by: { x?: number; y?: number }, end?: "touchCancel") {
  const from = middle(target());
  await swipe(from, { x: from.x + (by.x ?? 0), y: from.y + (by.y ?? 0) }, end);
  await wait(700); // back in its place
}

test("ApprovalCard: slide to approve", async () => {
  const onApprove = vi.fn();
  const drop = await show(<ApprovalCard title="Send it" onApprove={onApprove} />, ".cursor-grab");

  await gesture(drop, { x: 300 }, "touchCancel");
  expect(onApprove).not.toHaveBeenCalled();
  expect(drop().offsetWidth).toBe(44);

  await gesture(drop, { x: 300 });
  expect(onApprove).toHaveBeenCalledOnce();
});

test("ApprovalQueue: swipe to reject", async () => {
  const onReject = vi.fn();
  const queue = (
    <ApprovalQueue>
      <ApprovalCard title="Delete the branch" onReject={onReject} />
    </ApprovalQueue>
  );
  const title = await show(queue, "[id$=-title]");

  await gesture(title, { x: -160 }, "touchCancel");
  expect(onReject).not.toHaveBeenCalled();

  await gesture(title, { x: -160 });
  expect(onReject).toHaveBeenCalledOnce();
});

test("Composer: pull the grip out of focus mode", async () => {
  const composer = <Composer defaultExpanded value="" onValueChange={() => {}} onSubmit={() => {}} />;
  const grip = await show(composer, ".cursor-ns-resize");
  const expanded = () => container.querySelector("[aria-expanded]")?.getAttribute("aria-expanded");

  await gesture(grip, { y: -100 }, "touchCancel");
  expect(expanded()).toBe("true");

  await gesture(grip, { y: -100 });
  expect(expanded()).toBe("false");
});

test("Thinking: pull the line to open it", async () => {
  const line = await show(<Thinking status="done" thoughts={["Search it."]} />, "[aria-expanded]");

  await gesture(line, { y: 90 }, "touchCancel");
  expect(line().getAttribute("aria-expanded")).toBe("false");

  await gesture(line, { y: 90 });
  expect(line().getAttribute("aria-expanded")).toBe("true");
});

test("Versions: swipe to the one before", async () => {
  const versions = (
    <Versions>
      <Message role="assistant">The first answer.</Message>
      <Message role="assistant">The second answer.</Message>
    </Versions>
  );
  const answer = await show(versions, "article");

  await gesture(answer, { x: 120 }, "touchCancel");
  expect(container.textContent).toContain("The second answer.");

  await gesture(answer, { x: 120 });
  expect(container.textContent).toContain("The first answer.");
});

test("Sources: pull one to keep it", async () => {
  const link = await show(<Sources items={[{ url: "https://nextjs.org/docs", title: "Next.js docs" }]} />, "li a");
  const pinned = () => container.querySelectorAll("[aria-label='Pinned sources'] > li").length;

  await gesture(link, { x: 140 }, "touchCancel");
  expect(pinned()).toBe(0);

  await gesture(link, { x: 140 });
  expect(pinned()).toBe(1);
});
