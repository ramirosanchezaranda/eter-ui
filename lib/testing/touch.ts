import { cdp } from "vitest/browser";

/* Real touches for the tests: Chrome gets them as if they came from a screen. */

export type Point = { x: number; y: number };

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* The middle of an element, in the coordinates of the page that holds the test's iframe. */
export function middle(element: Element): Point {
  const box = element.getBoundingClientRect();
  const frame = window.frameElement?.getBoundingClientRect();
  return { x: box.x + box.width / 2 + (frame?.x ?? 0), y: box.y + box.height / 2 + (frame?.y ?? 0) };
}

/* Every finger that's on the screen, each time. */
export function touch(type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel", fingers: Point[]) {
  return cdp().send("Input.dispatchTouchEvent", { type, touchPoints: fingers.map((point, id) => ({ ...point, id })) });
}

/* One finger from a point to another. It lifts there, unless something interrupts it. */
export async function swipe(from: Point, to: Point, end: "touchEnd" | "touchCancel" = "touchEnd") {
  await touch("touchStart", [from]);
  for (let k = 1; k <= 6; k++) {
    await touch("touchMove", [{ x: from.x + ((to.x - from.x) * k) / 6, y: from.y + ((to.y - from.y) * k) / 6 }]);
  }
  await touch(end, []);
}
