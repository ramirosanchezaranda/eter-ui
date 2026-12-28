import type { ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import "@/app/globals.css";
import { ApprovalCard } from "@/registry/eter/approval-card/approval-card";
import { Message } from "@/registry/eter/message/message";
import { Versions } from "@/registry/eter/message/versions";
import { Notched } from "@/registry/eter/notched/notched";
import { Sources } from "@/registry/eter/sources/sources";
import { Thinking } from "@/registry/eter/thinking/thinking";
import { Reveal, StreamedWords } from "./motion";

vi.mock("next/link", () => ({ default: "a" }));

/*
 * A CSS filter costs on every frame of whatever moves on top of it, even when it can't be seen,
 * like blur(0px). Two of them, one on the notched cards and one left by the entrance, took a
 * weak GPU down to 4 frames per second. So: nothing may keep a filter once it's still.
 */
let container: HTMLElement;
let root: Root;

beforeEach(() => {
  container = document.body.appendChild(document.createElement("div"));
  container.style.padding = "80px"; // Reveal waits until its content is well inside the screen
  root = createRoot(container);
});

afterEach(() => {
  root.unmount();
  container.remove();
});

const filters = () =>
  [...container.querySelectorAll("*")]
    .map((element) => ({ element: element.className.toString().slice(0, 40), filter: getComputedStyle(element).filter }))
    .filter(({ filter }) => filter !== "none");

const cases: Record<string, ReactNode> = {
  Notched: <Notched className="p-6">Card</Notched>,
  Reveal: <Reveal>Tile</Reveal>,
  "Reveal, large": <Reveal large>Section</Reveal>,
  StreamedWords: <StreamedWords text="React components" />,
  Message: (
    <Message role="assistant" summary="Short" details={["One", "Two"]}>
      The full answer.
    </Message>
  ),
  "Message, streaming": (
    <Message role="assistant" streaming>
      The full answer.
    </Message>
  ),
  Versions: (
    <Versions>
      <p>First</p>
      <p>Second</p>
    </Versions>
  ),
  "Thinking, newest thought": <Thinking status="thinking" thoughts={["First thought"]} />,
  "Thinking, done": <Thinking status="done" thoughts={["First thought"]} duration={2} />,
  ApprovalCard: <ApprovalCard title="Send the email" />,
  Sources: <Sources items={[{ url: "https://nextjs.org" }, { url: "https://react.dev" }]} pinned={["https://react.dev"]} />,
};

test.each(Object.entries(cases))("%s keeps no filter once it's still", async (_, ui) => {
  root.render(ui);
  await expect.poll(() => container.textContent).not.toBe("");
  await expect.poll(filters, { timeout: 3000 }).toEqual([]);
});

test("switching versions leaves no filter behind", async () => {
  root.render(cases.Versions);
  await expect.poll(() => container.querySelector("button")).not.toBeNull();
  container.querySelector("button")?.click();
  await expect.poll(() => container.textContent).toContain("First");
  await expect.poll(filters, { timeout: 3000 }).toEqual([]);
});
