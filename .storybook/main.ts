import tailwindcss from "@tailwindcss/vite";
import { defineMain } from "@storybook/nextjs-vite/node";

export default defineMain({
  framework: "@storybook/nextjs-vite",
  stories: ["../components/**/*.stories.tsx", "../registry/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-vitest"],
  // Next builds Tailwind with Turbopack; Storybook runs on Vite, so it needs the Vite plugin.
  viteFinal: (config) => {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    return config;
  },
});
