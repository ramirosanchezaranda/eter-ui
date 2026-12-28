import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import "@/app/globals.css";
import { Sources } from "./sources";

let container: HTMLElement;
let root: Root;

beforeEach(() => {
  container = document.body.appendChild(document.createElement("div"));
  container.style.cssText = "width: 360px; height: 400px";
  root = createRoot(container);
});

afterEach(() => {
  root.unmount();
  container.remove();
});

const chip = () => {
  const link = container.querySelector<HTMLElement>("li a");
  if (!link) throw new Error("There are no sources yet");
  return link;
};
const pinned = () => container.querySelectorAll("[aria-label='Pinned sources'] > li").length;

/* Pulls the first source from its drop to a point this many pixels away. */
async function pull(distance: number) {
  const { left, top } = container.getBoundingClientRect();
  const drop = chip().getBoundingClientRect();
  await userEvent.dragAndDrop(chip(), container, {
    sourcePosition: { x: 18, y: 18 },
    targetPosition: { x: drop.left - left + 18 + distance, y: drop.top - top + 18 },
  });
}

test("a source comes back after a short pull, and breaks off after a long one", async () => {
  root.render(<Sources items={[{ url: "https://nextjs.org/docs", title: "Next.js docs" }]} />);
  await expect.poll(() => container.querySelectorAll("li a").length).toBe(1);

  await pull(50);
  expect(pinned()).toBe(0);

  // Again right away: the drop is still bouncing back, and the finger has to win over the spring.
  await pull(140);
  await expect.poll(pinned).toBe(1);
  await expect.poll(() => container.querySelector("[role=status]")?.textContent).toBe("Pinned nextjs.org");
});
