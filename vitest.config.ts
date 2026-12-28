import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type TestProjectConfiguration } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

// Tests run in a real browser.
const browser = (reducedMotion: "reduce" | "no-preference") => ({
  enabled: true,
  headless: true,
  provider: playwright({
    // CHROME_PATH lets a machine use its installed Chrome instead of Playwright's.
    launchOptions: { executablePath: process.env.CHROME_PATH },
    contextOptions: { reducedMotion },
  }),
  instances: [{ browser: "chromium" as const }],
});

// Every story is a test, with an axe check. Once per theme, because contrast changes.
// https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
const stories = (theme: "light" | "dark"): TestProjectConfiguration => ({
  extends: true,
  plugins: [
    storybookTest({ configDir: path.join(import.meta.dirname, ".storybook"), initialGlobals: { theme } }),
  ],
  test: {
    name: `stories, ${theme}`,
    // Tests see the final state of every animation, so axe never checks a half-faded frame.
    browser: browser("reduce"),
  },
});

export default defineConfig({
  test: {
    projects: [
      // Without a browser: registry.json against the code, and the demo's API.
      {
        resolve: { alias: { "@": import.meta.dirname } },
        test: { name: "node", include: ["*.test.ts", "app/**/*.test.ts"] },
      },
      stories("light"),
      stories("dark"),
      {
        // Stories run with reduced motion, so they can't tell whether an animation runs.
        // These few tests keep motion on and check that things really move.
        plugins: [tailwindcss()],
        resolve: { alias: { "@": import.meta.dirname } },
        define: { "process.env": {} }, // Next replaces it when it builds; Vite doesn't
        // Prepared before the tests start. Found halfway, Vite reloads and there are two copies of React.
        optimizeDeps: {
          include: [
            "react-dom/client",
            "react-dom/server",
            "motion/react",
            "lucide-react",
            "ai",
            "@ai-sdk/react",
            "@ai-sdk/anthropic",
            "zod",
          ],
        },
        test: {
          name: "motion",
          include: ["{components,registry}/**/*.motion.test.tsx"],
          browser: browser("no-preference"),
        },
      },
    ],
  },
});
