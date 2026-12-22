import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test } from "vitest";
import { Steps, type Step } from "./steps";

let container: HTMLElement;
let root: Root;

beforeEach(() => {
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
});

afterEach(() => {
  root.unmount();
  container.remove();
});

const steps = (first: Step["status"], second: Step["status"]): Step[] => [
  { label: "Draft the schema", detail: "books, authors", status: first },
  { label: "Write the migration", status: second },
];
const rail = () => container.querySelector('path[stroke="var(--brand)"]');
const drop = () => container.querySelector("svg circle");

test("a drop runs down the rail when a step completes, then lands", async () => {
  root.render(<Steps steps={steps("active", "pending")} />);
  await expect.poll(rail).not.toBeNull(); // the rail mounts once the step's height is known
  expect(drop()).toBeNull();

  root.render(<Steps steps={steps("done", "active")} />);
  await expect.poll(drop, { interval: 16 }).not.toBeNull();
  await expect.poll(drop, { timeout: 3000 }).toBeNull();
});

test("steps that start done don't send a drop", async () => {
  root.render(<Steps steps={steps("done", "active")} />);
  await expect.poll(rail).not.toBeNull();
  await new Promise((resolve) => setTimeout(resolve, 200));
  expect(drop()).toBeNull();
});
