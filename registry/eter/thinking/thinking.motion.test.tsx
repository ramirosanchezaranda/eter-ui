import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import "@/app/globals.css";
import { Thinking } from "./thinking";

const thoughts = ["They want to install a component.", "The documentation has a page about it.", "Search it."];

/*
 * On a phone, anything past the right edge makes the page wider than the screen, and
 * everything fixed to it jumps. At rest it all fits: it has to be checked in every frame.
 */
test("the fold stays inside the card", async () => {
  const screen = document.body.appendChild(document.createElement("div"));
  screen.style.cssText = "width: 320px; height: 300px; overflow: auto";
  const root = createRoot(screen);
  root.render(<Thinking status="thinking" thoughts={thoughts} />);
  await expect.poll(() => screen.textContent).toContain(thoughts[2]);

  root.render(<Thinking status="done" thoughts={thoughts} />);
  const widths = new Set<number>();
  const start = performance.now();
  while (performance.now() - start < 900) {
    await new Promise(requestAnimationFrame);
    widths.add(screen.scrollWidth);
  }
  expect([...widths]).toEqual([320]);

  root.unmount();
  screen.remove();
});
