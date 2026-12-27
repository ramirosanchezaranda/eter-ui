import type { Preview } from "@storybook/nextjs-vite";
import "../app/globals.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
    backgrounds: { disable: true },
    // Accessibility violations (axe) fail the story's test.
    a11y: { test: "error" },
  },
  // A light / dark switch in the toolbar. The tests run every story in both (vitest.config.ts).
  initialGlobals: { theme: "light" },
  globalTypes: {
    theme: {
      toolbar: { title: "Theme", icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  decorators: [
    (Story, { globals }) => (
      <div className={`${globals.theme} bg-background p-10 font-sans text-foreground`}>
        <Story />
      </div>
    ),
  ],
};

export default preview;
