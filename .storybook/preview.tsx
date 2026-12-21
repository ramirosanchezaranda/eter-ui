import type { Preview } from "@storybook/nextjs-vite";
import "../app/globals.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
    backgrounds: { disable: true },
    // Accessibility violations (axe) fail the story's test.
    a11y: { test: "error" },
  },
  decorators: [
    (Story) => (
      <div className="bg-background p-10 font-sans text-foreground">
        <Story />
      </div>
    ),
  ],
};

export default preview;
