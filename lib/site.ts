export const site = {
  name: "eter-ui",
  description: "Open-source React components for AI interfaces.",
  // Set NEXT_PUBLIC_SITE_URL in Vercel once the production domain is known.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://eter-ui.vercel.app",
  repo: "https://github.com/ramirosanchezaranda/eter-ui",
  author: {
    name: "Ramiro Sánchez Aranda",
    url: "https://github.com/ramirosanchezaranda",
  },
} as const;
