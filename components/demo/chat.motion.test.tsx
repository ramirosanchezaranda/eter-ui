import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { POST } from "@/app/api/chat/route";
import "@/app/globals.css";
import { Chat } from "./chat";

/* The whole demo: the real chat, against the real route and its script, with no server in between. */
let container: HTMLElement;
let root: Root;

beforeEach(async () => {
  vi.stubGlobal("fetch", (url: string, init: RequestInit) => POST(new Request(new URL(url, location.href), init)));
  // The script takes its time to answer; the test doesn't.
  const wait = window.setTimeout.bind(window);
  vi.stubGlobal("setTimeout", (run: () => void, ms = 0) => wait(run, ms / 20));

  await page.viewport(390, 844);
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
  root.render(<Chat live={false} />);
});

afterEach(() => {
  root.unmount();
  container.remove();
  vi.unstubAllGlobals();
});

const press = (name: string) => userEvent.click(page.getByRole("button", { name, exact: true }));

test("a question: it searches, answers, links its sources and lets you shorten the answer", async () => {
  await press("Install it");
  await expect.element(page.getByText(/^Set up shadcn first/)).toBeVisible();
  await expect.element(page.getByRole("link", { name: /Installation/ })).toBeVisible();
  await expect.element(page.getByText("Found 3 pages").first()).toBeVisible();

  // From afar, only the question and one line are left.
  await press("Summary");
  await expect.element(page.getByText(/^Run the shadcn CLI/)).toBeVisible();
  const search = page.getByText("Found 3 pages").first().element().closest("[inert]");
  await expect.poll(() => search?.getBoundingClientRect().height).toBe(0);
});

test("an action waits for approval, then runs step by step", async () => {
  await press("Open an issue");
  await expect.element(page.getByText("Approval needed")).toBeVisible();
  await expect.element(page.getByText("Composer: add voice input")).toBeVisible();

  await press("Approve without sliding");
  await expect.element(page.getByText(/^Look for duplicates/)).toBeVisible();
  await expect.element(page.getByText(/nothing was sent to GitHub/)).toBeVisible();
});

test("when the server refuses, the question comes back to the field with the reason", async () => {
  vi.stubGlobal("fetch", async () => new Response("Too many messages. Try again in a few minutes.", { status: 429 }));
  await press("Install it");
  await expect.element(page.getByRole("alert").getByText(/^Too many messages/)).toBeVisible();
  await expect.element(page.getByRole("textbox")).toHaveValue("How do I install a component?");
});
