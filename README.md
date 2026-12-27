<a href="https://eter-ui.vercel.app">
  <img src="app/opengraph-image.png" alt="eter-ui: React components for AI interfaces." />
</a>

# eter-ui

React components for AI interfaces: answers you pinch, approvals you slide, sources you pull out. They install with the shadcn CLI, so the code lands in your project and it's yours to change.

**[Try the demo](https://eter-ui.vercel.app/demo)** · **[Read the docs](https://eter-ui.vercel.app/docs)**

<p>
  <img src=".github/media/pinch.webp" width="270" alt="Two fingers pinch a long answer. It becomes three steps, then one line, and opens again." />
  <img src=".github/media/slide.webp" width="270" alt="A finger slides the orange handle to the end of the track, and the card says Approved." />
  <img src=".github/media/pull.webp" width="270" alt="A finger pulls the number of a source until it breaks off, and the source stays as a card." />
</p>

Every gesture has a button and a key that do the same.

## Install

It needs React 19, Tailwind CSS v4 and a project set up with shadcn (`npx shadcn@latest init`). Then add a component by its URL:

```bash
npx shadcn@latest add https://eter-ui.vercel.app/r/message.json
```

```tsx
import { Message } from "@/components/eter/message/message";

<Message
  role="assistant"
  summary="Run the shadcn CLI, and the code is yours."
  details={["Set up shadcn", "Add the component by its URL", "Change what you like"]}
>
  {answer}
</Message>
```

To add them all: `npx shadcn@latest add https://eter-ui.vercel.app/r/all.json`

## Components

| Component | What it does |
| --- | --- |
| [Message](https://eter-ui.vercel.app/docs/message) | A chat message. Pinch it to switch between the full answer, its steps and a summary. |
| [Message Actions](https://eter-ui.vercel.app/docs/message-actions) | What you can do with an answer: one drop that splits into several. |
| [Composer](https://eter-ui.vercel.app/docs/composer) | The input where people write to the model, with send and stop. |
| [Thinking](https://eter-ui.vercel.app/docs/thinking) | Shows the model reasoning as a trail of thoughts, then folds it into one line. |
| [Steps](https://eter-ui.vercel.app/docs/steps) | An agent's steps on a rail. Each finished step sends a drop down to the next one. |
| [Tool Call](https://eter-ui.vercel.app/docs/tool-call) | A tool call that starts as a pill and stretches into a card when results arrive. |
| [Approval Card](https://eter-ui.vercel.app/docs/approval-card) | Asks a person to approve an action before an agent runs it. |
| [Sources](https://eter-ui.vercel.app/docs/sources) | The links behind an answer. Pull one until it breaks off and it stays as a card. |

The small pieces they're made of install on their own too: `live-drop`, `rolling-number`, `silver-shimmer`, `notched`, `neck` and `springs`.

## Decisions

- **One idea everywhere.** The AI is an orange drop. It's the cursor while an answer streams, it thinks while you wait, and it ends in the notch of the card, as a button or a sparkle.
- **A gesture is never the only way.** A button and a key do the same as the pinch, the slide and the pull (WCAG 2.5.1, 2.5.7 and 2.1.1). With reduced motion everything works without the animations.
- **An accident is never a yes.** If a call interrupts the slide, the drop goes back and nothing is approved. Every gesture follows that rule, and has a test for it.
- **Fast on a slow phone.** Repainting shadows is what costs the most. When a whole conversation gets shorter, the cards change at once and only the small drops fly. On a simulated slow GPU, that went from 13 to more than 40 frames per second.
- **Docs that stay true.** The list of props is read from the TypeScript code, and a test compares what the CLI installs with what each file imports.

## The demo

[The demo](https://eter-ui.vercel.app/demo) is a chat with an agent that knows this library. It thinks, searches the docs, answers with its sources, and asks before it opens an issue (that part is simulated: nothing reaches GitHub). The summary and the steps come with the answer, so a pinch never waits for a request.

It runs on the Vercel AI SDK with Claude. Without an API key the same code runs with a scripted model, and a label says which of the two is answering.

## Run it

```bash
npm install
npm run dev        # the site, the docs and the demo: localhost:3000
npm run storybook  # every component in every state: localhost:6006
npm test           # in a real browser, once you run: npx playwright install chromium
```

For Claude in the demo, put `ANTHROPIC_API_KEY=your-key` in `.env.local`. Only the server reads it.

```
registry/eter     the components, exactly as they install
registry.json     what the shadcn CLI reads
app/docs          the docs, with a live example of each component
app/demo          the chat, with its API in app/api/chat
components/site   parts of the website, not of the library
```

Every story is a test, with an axe check in light and in dark. Other tests keep the animations on: they pinch, slide and pull with real touches, and compare the server's HTML with the browser's. They all run before every push (`.githooks/pre-push`).

## License

[MIT](LICENSE). Designed and directed by [Ramiro Sánchez Aranda](https://github.com/ramirosanchezaranda), and written together with Claude Code.
