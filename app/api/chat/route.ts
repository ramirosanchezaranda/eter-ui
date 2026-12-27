import { anthropic, type AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  hasToolCall,
  isStepCount,
  safeValidateUIMessages,
  streamText,
  toUIMessageStream,
} from "ai";
import { allowRequest } from "@/lib/demo/rate-limit";
import { scriptedModel } from "@/lib/demo/scripted-model";
import { tools, type DemoMessage } from "@/lib/demo/tools";

export const maxDuration = 60;

const MAX_QUESTIONS = 6; // the model sees the last ones, with their answers
const MAX_LENGTH = 600; // characters in a question
const MAX_TOTAL = 60_000; // characters in everything the model sees

const instructions = `You are the assistant in the demo of eter-ui, an open-source set of React components for AI interfaces.
Answer only questions about eter-ui and its components. For anything else, say in one sentence that this demo only talks about eter-ui.
Search the documentation before you answer, and don't state anything it doesn't say.
Write plain text without Markdown, in the person's language, in two short paragraphs at most.
Right after every answer, call shortenAnswer once.
When someone wants to report a problem, call openIssue. If they don't approve it, don't try again.
Opening an issue is simulated: once it runs, say that nothing was sent to GitHub.`;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = await safeValidateUIMessages<DemoMessage>({ messages: body?.messages, tools });
  if (!parsed.success) return new Response("That isn't a conversation.", { status: 400 });

  const messages = lastQuestions(parsed.data);
  const fits = messages.every(
    ({ role, parts }) =>
      role !== "user" || parts.every((part) => part.type === "text" && part.text.length <= MAX_LENGTH),
  );
  if (!fits) {
    return new Response(`That's too long for this demo. Keep it under ${MAX_LENGTH} characters.`, { status: 400 });
  }
  if (JSON.stringify(messages).length > MAX_TOTAL) {
    return new Response("This conversation got too long. Start a new one.", { status: 400 });
  }

  // With a key, Claude answers. Without one, a script does, and everything else is the same.
  const live = Boolean(process.env.ANTHROPIC_API_KEY);
  if (live && !allowRequest(request)) {
    return new Response("Too many messages. Try again in a few minutes.", { status: 429 });
  }

  const result = streamText({
    model: live ? anthropic("claude-haiku-5-5") : scriptedModel,
    instructions,
    // A question left without an answer, like an approval nobody gave, is dropped.
    messages: await convertToModelMessages(messages, { tools, ignoreIncompleteToolCalls: true }),
    tools,
    toolApproval: { openIssue: "user-approval" },
    // Tool, answer, shorter versions: that's all it ever needs.
    stopWhen: [hasToolCall("shortenAnswer"), isStepCount(5)],
    maxOutputTokens: 2000,
    abortSignal: request.signal,
    providerOptions: {
      anthropic: {
        effort: "low",
        thinking: { type: "adaptive", display: "summarized" },
      } satisfies AnthropicLanguageModelOptions,
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      sendReasoning: true,
      onError: (error) => {
        console.error(error);
        return "Something went wrong.";
      },
    }),
  });
}

/* A long chat doesn't cost more than a short one: older questions stay in the browser. */
function lastQuestions(messages: DemoMessage[]) {
  const questions = messages.flatMap((message, index) => (message.role === "user" ? [index] : []));
  return messages.slice(questions.at(-MAX_QUESTIONS) ?? 0);
}
