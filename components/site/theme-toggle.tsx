"use client";

import { Moon, Sun } from "lucide-react";
import type { MouseEvent } from "react";

/*
 * Switches between light and dark. The new theme spills out of the button like a
 * drop, with eterCore's reveal curve (see "Theme" in globals.css). Browsers without
 * view transitions, and people who prefer less motion, get a plain switch.
 */
export function ThemeToggle() {
  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;

    const change = () => {
      const dark = root.classList.toggle("dark");
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch {
        // Storage can be blocked; the theme still changes for this visit.
      }
    };

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !document.startViewTransition) return change();

    const button = event.currentTarget.getBoundingClientRect();
    root.style.setProperty("--spill-from", `${button.x + button.width / 2}px ${button.y + button.height / 2}px`);
    document.startViewTransition(change);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="grid size-9 place-items-center rounded-full transition-colors hover:bg-card"
    >
      {/* CSS picks the icon: the server doesn't know the theme, so both are in the HTML. */}
      <Moon aria-hidden className="size-4 dark:hidden" />
      <Sun aria-hidden className="hidden size-4 dark:block" />
      <span className="sr-only">Switch between light and dark</span>
    </button>
  );
}
