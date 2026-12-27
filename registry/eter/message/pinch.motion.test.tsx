import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test } from "vitest";
import { cdp } from "vitest/browser";
import "@/app/globals.css";
import { Conversation } from "./conversation";
import { Message } from "./message";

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

const names = () => [...container.querySelectorAll("article")].map((article) => article.ariaLabel);

type Point = { x: number; y: number };

/* The middle of an element, in the coordinates of the page that holds the test's iframe. */
function middle(element: Element): Point {
  const box = element.getBoundingClientRect();
  const frame = window.frameElement?.getBoundingClientRect();
  return { x: box.x + box.width / 2 + (frame?.x ?? 0), y: box.y + box.height / 2 + (frame?.y ?? 0) };
}

/* Two real fingers that land on a and b, and move until they're `ratio` times as far apart. */
async function pinch(a: Point, b: Point, ratio: number) {
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", touchPoints: Point[]) =>
    cdp().send("Input.dispatchTouchEvent", { type, touchPoints: touchPoints.map((point, id) => ({ ...point, id })) });
  const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const move = ({ x, y }: Point, k: number) => ({ x: center.x + (x - center.x) * k, y: center.y + (y - center.y) * k });

  await touch("touchStart", [a]);
  await touch("touchStart", [a, b]);
  for (let step = 1; step <= 6; step++) {
    const k = 1 + ((ratio - 1) * step) / 6;
    await touch("touchMove", [move(a, k), move(b, k)]);
  }
  await touch("touchEnd", []);
}

test("two fingers on an answer change that answer; on two answers, the whole conversation", async () => {
  root.render(
    <Conversation zoomable>
      <Message role="assistant" summary="One." details={["First"]}>
        The first full answer.
      </Message>
      <Message role="assistant" summary="Two." details={["Second"]}>
        The second full answer.
      </Message>
    </Conversation>,
  );
  await expect.poll(() => names().length).toBe(2);
  await new Promise((resolve) => setTimeout(resolve, 600)); // the messages are still coming in
  const [first, second] = container.querySelectorAll("article");

  const on = middle(first);
  await pinch({ ...on, x: on.x - 60 }, { ...on, x: on.x + 60 }, 0.7);
  await expect.poll(names).toEqual(["Assistant message, steps", "Assistant message, full answer"]);

  await pinch(middle(first), middle(second), 0.7);
  await expect.poll(names).toEqual(["Assistant message, steps", "Assistant message, steps"]);
});

/*
 * One card grows with a spring. All of them at once repaint every shadow on every frame, and
 * a weak GPU drops to 13 frames per second. So each card can only have two heights: the old
 * one and the new one.
 */
test("the whole conversation takes its new shape at once", async () => {
  const long = "A full answer that takes a few lines, because it explains the whole thing from the start. ".repeat(3);
  root.render(
    <Conversation zoomable>
      <Message role="assistant" summary="One.">
        {long}
      </Message>
      <Message role="assistant" summary="Two.">
        {long}
      </Message>
    </Conversation>,
  );
  await expect.poll(() => names().length).toBe(2);
  await new Promise((resolve) => setTimeout(resolve, 600));

  const articles = [...container.querySelectorAll("article")];
  const heights = articles.map(() => new Set<number>());
  const look = () => articles.forEach((article, index) => heights[index].add(article.offsetHeight));
  look();
  container.querySelector("button")!.click(); // "Summary", the first one of the control
  const start = performance.now();
  while (performance.now() - start < 500) {
    await new Promise(requestAnimationFrame);
    look();
  }
  expect(names()).toEqual(["Assistant message, summary", "Assistant message, summary"]);
  expect(heights.map((seen) => seen.size)).toEqual([2, 2]);
});
