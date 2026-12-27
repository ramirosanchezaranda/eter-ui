import { docs, type Doc } from "@/lib/docs";
import { site } from "@/lib/site";

export type Page = { title: string; url: string; description: string; text: string };

// The guides are written as React components, so what the assistant can read of them is here.
const guides: Record<string, string> = {
  introduction:
    "eter-ui is an open-source set of React components for AI interfaces. You add them with the shadcn CLI, so the code lands in your project and you can change any line. MIT license.",
  installation: `You need React 19, Tailwind CSS v4 and a project set up with shadcn (npx shadcn@latest init). Then run npx shadcn@latest add ${site.url}/r/message.json, with the name of the component you want. The files land in components/eter, and the CLI installs what they need. To get every component at once, use all.json.`,
  principles:
    "Notched shapes, four springs, blur only on what comes in or goes out, and gestures that always have a button and a keyboard path (WCAG 2.5.1 and 2.5.7). With reduced motion, springs jump to their final state and loops stop.",
  motion:
    "The live drop is the AI's presence: it breathes, thinks, listens, speaks and turns into a sparkle when it's done. Numbers roll like a counter and text in progress shines in halftone silver.",
  theming:
    "Components use the standard shadcn CSS variables, in light and dark, plus --brand and --brand-foreground for the accent color. Change --brand in your global CSS and every component follows. To get the whole look of this site, install theme.json.",
};

function textOf(doc: Doc) {
  if (!doc.component) return guides[doc.slug] ?? "";
  const { states, motion, gesture, accessibility } = doc.component;
  const gestures = gesture ? [`Gesture: ${gesture.name}`, `Without the gesture: ${gesture.alternative}`] : [];
  return [...states, ...gestures, ...motion, ...accessibility].join(" ");
}

// Words of four letters or more, without the ending, so "installing" finds "installation".
const wordsOf = (text: string) => (text.toLowerCase().match(/[a-z]{4,}/g) ?? []).map((word) => word.slice(0, 6));
const EVERYWHERE = new Set(wordsOf("eter component components does work with what which about have this that your from"));

/*
 * The pages that share the most words with a question. The docs are small enough to
 * read them all every time: no index and no embeddings.
 */
export function searchDocs(query: string, limit = 3): Page[] {
  const asked = [...new Set(wordsOf(query))].filter((word) => !EVERYWHERE.has(word));
  return docs
    .map((doc) => {
      const title = new Set(wordsOf(doc.title));
      const body = new Set(wordsOf(`${doc.description} ${textOf(doc)}`));
      // A word in the title says much more than one in the text.
      const score = asked.reduce((sum, word) => sum + (title.has(word) ? 5 : 0) + (body.has(word) ? 1 : 0), 0);
      return { doc, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ doc }) => ({
      title: doc.title,
      url: `${site.url}/docs/${doc.slug}`,
      description: doc.description,
      text: textOf(doc),
    }));
}
