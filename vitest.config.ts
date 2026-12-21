import path from "node:path";
import { defineConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

// Every story runs as a test in a real browser, with an axe check.
// https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(import.meta.dirname, ".storybook") })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            // CHROME_PATH lets a machine use its installed Chrome instead of Playwright's.
            provider: playwright({ launchOptions: { executablePath: process.env.CHROME_PATH } }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
