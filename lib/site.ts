export const site = {
  name: "eter-ui",
  description: "Open-source React components for AI interfaces.",
  // Another address, e.g. to try the registry on your machine: NEXT_PUBLIC_SITE_URL.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://eter-ui.vercel.app",
  repo: "https://github.com/ramirosanchezaranda/eter-ui",
  author: {
    name: "Ramiro Sánchez Aranda",
    url: "https://github.com/ramirosanchezaranda",
  },
} as const;
