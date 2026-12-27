import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

// Every story runs as a test in a real browser, with an axe check.
// https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    projects: [
      { test: { name: "registry", include: ["registry.test.ts"] } },
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(import.meta.dirname, ".storybook") })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              // CHROME_PATH lets a machine use its installed Chrome instead of Playwright's.
              launchOptions: { executablePath: process.env.CHROME_PATH },
              // Tests see the final state of every animation, so axe never checks a half-faded frame.
              contextOptions: { reducedMotion: "reduce" },
            }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
      {
        // Stories run with reduced motion, so they can't tell whether an animation runs.
        // These few tests keep motion on and check that things really move.
        plugins: [tailwindcss()],
        resolve: { alias: { "@": import.meta.dirname } },
        // Prepared before the tests start. Found halfway, Vite reloads and there are two copies of React.
        optimizeDeps: { include: ["react-dom/client", "react-dom/server", "motion/react", "lucide-react"] },
        test: {
          name: "motion",
          include: ["{components,registry}/**/*.motion.test.tsx"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              launchOptions: { executablePath: process.env.CHROME_PATH },
              contextOptions: { reducedMotion: "no-preference" },
            }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
