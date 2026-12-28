import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test } from "vitest";
import "@/app/globals.css";
import { middle, swipe, touch, wait, type Point } from "@/lib/testing/touch";
import { Conversation } from "./conversation";
import { Message } from "./message";
import { Versions } from "./versions";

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

/* The last line of a card's text: what goes away first, and ends up outside the card. */
function lastLine(card: Element): Point {
  const { x, y } = middle(card);
  return { x, y: y + card.getBoundingClientRect().height / 2 - 34 };
}

/*
 * Two fingers land on a and b, and move until they're `ratio` times as far apart.
 * With a pace they take that many milliseconds per step, as people do.
 */
async function pinch(a: Point, b: Point, ratio: number, pace = 0) {
  const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const move = ({ x, y }: Point, k: number) => ({ x: center.x + (x - center.x) * k, y: center.y + (y - center.y) * k });

  await touch("touchStart", [a]);
  await touch("touchStart", [a, b]);
  for (let step = 1; step <= 6; step++) {
    const k = 1 + ((ratio - 1) * step) / 6;
    await touch("touchMove", [move(a, k), move(b, k)]);
    if (pace) await wait(pace);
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
  await wait(600); // the messages are still coming in
  const [first, second] = container.querySelectorAll("article");

  const on = middle(first);
  await pinch({ ...on, x: on.x - 60 }, { ...on, x: on.x + 60 }, 0.7);
  await expect.poll(names).toEqual(["Assistant message, steps", "Assistant message, full answer"]);

  await pinch(middle(first), middle(second), 0.7);
  await expect.poll(names).toEqual(["Assistant message, steps", "Assistant message, steps"]);
});

/*
 * When the level changes, the text under the fingers goes away and the card gets shorter, so
 * they end up outside it. The pinch still has to follow them, and see them lift: if it
 * misses one, every pinch after that counts three fingers and does nothing.
 */
test("the fingers can end up outside the card they're pinching", async () => {
  root.render(
    <Message role="assistant" summary="One line." details={["First", "Second"]}>
      {"A full answer that takes a few lines, because it explains the whole thing from the start. ".repeat(4)}
    </Message>,
  );
  await expect.poll(() => names().length).toBe(1);
  await wait(600);

  const card = container.querySelector("article")!;
  const low = lastLine(card);
  await pinch({ ...low, x: low.x - 80 }, { ...low, x: low.x + 80 }, 0.4, 150);
  await expect.poll(names).toEqual(["Assistant message, summary"]); // two levels with one long pinch

  await wait(600);
  const on = middle(card);
  await pinch({ ...on, x: on.x - 60 }, { ...on, x: on.x + 60 }, 2.4, 150);
  await expect.poll(names).toEqual(["Assistant message, full answer"]); // and back
});

test("after a pinch, one finger still swipes between versions", async () => {
  const long = "The first answer takes a few lines, because it explains the whole thing from the start. ".repeat(3);
  root.render(
    <Versions>
      <Message role="assistant" summary="The first.">
        {long}
      </Message>
      <Message role="assistant" summary="The second.">
        {long}
      </Message>
    </Versions>,
  );
  await expect.poll(() => names().length).toBe(1);
  await wait(600);

  const card = container.querySelector("article")!;
  const low = lastLine(card);
  await pinch({ ...low, x: low.x - 80 }, { ...low, x: low.x + 80 }, 0.6, 150);
  await expect.poll(names).toEqual(["Assistant message, summary"]);
  await wait(600);

  const from = middle(card);
  await swipe(from, { ...from, x: from.x + 120 });
  await expect.poll(() => container.textContent).toContain("Version 1 of 2");
});

/* Safari sends the rest of the gesture to the element it began on, even when it's no longer on the page. */
test("the pinch goes on when its events only reach the text that's gone", async () => {
  root.render(
    <Message role="assistant" summary="One line." details={["First", "Second"]}>
      The full answer.
    </Message>,
  );
  await expect.poll(() => names().length).toBe(1);
  const card = container.querySelector("article")!;
  const text = [...card.querySelectorAll("p")].find((p) => p.textContent === "The full answer.")!;
  const finger = (type: string, pointerId: number, clientX: number) =>
    text.dispatchEvent(new PointerEvent(type, { pointerId, clientX, pointerType: "touch", bubbles: true }));

  finger("pointerdown", 1, 100);
  finger("pointerdown", 2, 200);
  finger("pointermove", 2, 170);
  await expect.poll(names).toEqual(["Assistant message, steps"]);
  await expect.poll(() => text.isConnected).toBe(false);

  finger("pointermove", 2, 140);
  await expect.poll(names).toEqual(["Assistant message, summary"]);

  finger("pointerup", 1, 100);
  finger("pointerup", 2, 140);
  await expect.poll(() => getComputedStyle(card.parentElement!).transform).toBe("none"); // back to its size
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
  await wait(600);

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
