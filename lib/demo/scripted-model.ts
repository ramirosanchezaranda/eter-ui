import type { LanguageModel } from "ai";
import type { Page } from "./search-docs";

/*
 * A "model" that follows a script. It lets the demo run without an API key, and it plugs
 * into the AI SDK like any other model: the tools, the approvals and the streaming are real.
 */
type Model = Extract<LanguageModel, { specificationVersion: "v4" }>;
type Prompt = Parameters<Model["doStream"]>[0]["prompt"];
type Part = Awaited<ReturnType<Model["doStream"]>>["stream"] extends ReadableStream<infer P> ? P : never;

export const scriptedModel: Model = {
  specificationVersion: "v4",
  provider: "eter-ui",
  modelId: "scripted",
  supportedUrls: {},
  doGenerate: async () => {
    throw new Error("The scripted model only streams.");
  },
  doStream: async ({ prompt }) => {
    const parts = reply(prompt);
    const stream = new ReadableStream<Part>({
      async pull(controller) {
        const { value, done } = await parts.next();
        if (done) controller.close();
        else controller.enqueue(value);
      },
      // The person pressed stop.
      cancel: () => void parts.return(undefined),
    });
    return { stream };
  },
};

type Answer = { text: string; summary: string; steps: string[] };

const ANSWERS: (Answer & { about: RegExp; search: string })[] = [
  {
    about: /install|add |set ?up|start/i,
    search: "installation shadcn cli",
    text: "Set up shadcn first with npx shadcn@latest init, if your project doesn't have it yet. You need React 19 and Tailwind CSS v4.\n\nThen run npx shadcn@latest add with the URL of the component. The CLI copies the files into components/eter, installs Motion and adds a few variables to your CSS. From there the code is yours: change any line.",
    summary: "Run the shadcn CLI with the component's URL, and the code is yours.",
    steps: ["Set up shadcn in your project", "Run npx shadcn add with the component's URL", "Import it and change what you like"],
  },
  {
    about: /gesture|keyboard|accessib|screen reader|reduced|finger/i,
    search: "principles gestures keyboard",
    text: "Yes. Every gesture is a shortcut, and there's always another way. Pinching a message has a button in its notch and the keys 1, 2 and 3. Sliding to approve has a button right below. Pulling a source has a pin.\n\nChanges are announced to screen readers, and with reduced motion everything switches without animation. Each story in the repository runs an axe check, in light and in dark.",
    summary: "Yes: every gesture has a button and a keyboard path.",
    steps: ["Each gesture has a visible button", "The keyboard reaches everything", "Screen readers hear every change", "Reduced motion is respected"],
  },
  {
    about: /colou?r|orange|theme|dark|brand/i,
    search: "theming brand color",
    text: "Yes. Components take the colors your project already has, in light and in dark. They only add a few variables of their own, and the main one is --brand, the orange.\n\nChange --brand and --brand-foreground in your global CSS and every component follows. Check the contrast when you do: white text on the default orange doesn't pass, that's why it's dark.",
    summary: "Yes. They follow your theme, and --brand is the orange.",
    steps: ["Set --brand in your global CSS", "Set --brand-foreground for the text on it", "Check the contrast between the two"],
  },
];

async function* reply(prompt: Prompt): AsyncGenerator<Part> {
  const last = prompt.at(-1);
  const question = prompt.findLast((message) => message.role === "user")?.content.map(textIn).join(" ") ?? "";
  const written = ANSWERS.find(({ about }) => about.test(question));

  // Second turn: a tool has answered.
  const result = last?.role === "tool" ? last.content.findLast((part) => part.type === "tool-result") : undefined;
  if (result) {
    const { text, ...shorter } =
      result.toolName === "openIssue"
        ? afterTheIssue(result.output.type !== "execution-denied")
        : (written ?? fromTheDocs(result.output.type === "json" ? (result.output.value as unknown as Page[]) : []));
    await wait(700); // a model takes a moment to start again
    yield* write(text);
    yield* callTool("shortenAnswer", { summary: shorter.summary, steps: shorter.steps });
    return yield finish("tool-calls");
  }

  // First turn: think, then use a tool.
  if (/\b(bug|issue|report|broken|crash|feature|request)/i.test(question)) {
    yield* think([
      "They want something on eter-ui's issue tracker.",
      "I can open an issue, but that writes to a public repository.",
      "That needs their approval first, with the exact text in front of them.",
    ]);
    yield* callTool("openIssue", issueFrom(question));
  } else {
    yield* think([
      "They're asking about eter-ui.",
      "I shouldn't answer from memory: the documentation is right here.",
      "Search it, and link the pages I use.",
    ]);
    yield* callTool("searchDocs", { query: written?.search ?? question });
  }
  yield finish("tool-calls");
}

/* No written answer for this question: what the closest page says. */
function fromTheDocs([page]: Page[]): Answer {
  if (!page) {
    return {
      text: "I couldn't find that in eter-ui's documentation. This demo follows a script, so it only knows what's written there.\n\nAsk me how to install a component, how it works without gestures, or about any component by its name.",
      summary: "That isn't in the documentation.",
      steps: ["Ask how to install a component", "Ask about a component by its name"],
    };
  }
  const sentences = page.text.match(/[^.!?]+[.!?]+/g)?.map((sentence) => sentence.trim()) ?? [];
  return {
    text: `The closest page is ${page.title}. ${page.description}\n\n${sentences.slice(0, 4).join(" ")}`,
    summary: page.description,
    steps: sentences.slice(0, 3),
  };
}

function issueFrom(question: string) {
  if (/voice/i.test(question)) {
    return { title: "Composer: add voice input", body: "A button to dictate the message instead of typing it." };
  }
  return { title: question.length > 60 ? `${question.slice(0, 57)}…` : question, body: question };
}

const afterTheIssue = (approved: boolean): Answer =>
  approved
    ? {
        text: "You approved it, so it ran. In your app, this is where the issue gets created.\n\nThis is a demo, so nothing was sent to GitHub. The approval was real: the server stopped and waited for you.",
        summary: "Approved and done, but nothing was sent: it's a demo.",
        steps: ["You approved the exact text", "The server ran the tool", "Nothing was sent to GitHub"],
      }
    : {
        text: "Fine, I won't open it. Nothing ran.\n\nThat's the point of asking first: the tool only runs on the server after you say yes.",
        summary: "Nothing ran.",
        steps: ["You rejected it", "The tool never ran"],
      };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const textIn = (part: { type: string; text?: string }) => (part.type === "text" ? (part.text ?? "") : "");

async function* think(thoughts: string[]): AsyncGenerator<Part> {
  yield { type: "reasoning-start", id: "thinking" };
  for (const thought of thoughts) {
    await wait(900);
    yield { type: "reasoning-delta", id: "thinking", delta: `${thought}\n` };
  }
  await wait(900);
  yield { type: "reasoning-end", id: "thinking" };
}

async function* write(text: string): AsyncGenerator<Part> {
  yield { type: "text-start", id: "answer" };
  for (const word of text.match(/\s*\S+/g) ?? []) {
    await wait(35);
    yield { type: "text-delta", id: "answer", delta: word };
  }
  yield { type: "text-end", id: "answer" };
}

/* A model takes a moment to write what it sends to a tool. */
async function* callTool(toolName: string, input: object): AsyncGenerator<Part> {
  const id = crypto.randomUUID();
  const json = JSON.stringify(input);
  yield { type: "tool-input-start", id, toolName };
  yield { type: "tool-input-delta", id, delta: json };
  await wait(900);
  yield { type: "tool-input-end", id };
  yield { type: "tool-call", toolCallId: id, toolName, input: json };
}

const finish = (unified: "stop" | "tool-calls"): Part => ({
  type: "finish",
  finishReason: { unified, raw: undefined },
  usage: {
    inputTokens: { total: 0, noCache: 0, cacheRead: undefined, cacheWrite: undefined },
    outputTokens: { total: 0, text: 0, reasoning: undefined },
  },
});
