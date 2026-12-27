import { DefaultChatTransport, readUIMessageStream, type UIMessageChunk } from "ai";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { DemoMessage } from "@/lib/demo/tools";
import { POST } from "./route";

/*
 * The whole demo without a browser: the real route, the real AI SDK and the scripted model.
 */
beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "");
  // The script takes its time to answer; the test jumps from one wait to the next.
  vi.useFakeTimers().setTimerTickMode("nextTimerAsync");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const ask = (text: string): DemoMessage => ({ id: "question", role: "user", parts: [{ type: "text", text }] });
const post = (messages: unknown) =>
  POST(new Request("http://localhost/api/chat", { method: "POST", body: JSON.stringify({ messages }) }));

/* Sends the conversation and returns the assistant's message, the way useChat would build it. */
async function answer(messages: DemoMessage[]) {
  class Transport extends DefaultChatTransport<DemoMessage> {
    read = (stream: ReadableStream<Uint8Array<ArrayBuffer>>) => this.processResponseStream(stream);
  }
  const response = await post(messages);
  const stream: ReadableStream<UIMessageChunk> = new Transport().read(response.body!);
  const last = messages.at(-1);
  let message: DemoMessage | undefined;
  for await (const next of readUIMessageStream<DemoMessage>({
    stream,
    message: last?.role === "assistant" ? last : undefined,
  })) {
    message = next;
  }
  return message!;
}

const find = <T extends DemoMessage["parts"][number]["type"]>(message: DemoMessage, type: T) =>
  message.parts.find((part) => part.type === type) as Extract<DemoMessage["parts"][number], { type: T }> | undefined;

test("a question: it thinks, searches the docs, answers, and brings the shorter versions", async () => {
  const message = await answer([ask("How do I install a component?")]);

  expect(find(message, "reasoning")?.text).toContain("documentation");
  const search = find(message, "tool-searchDocs");
  expect(search?.state).toBe("output-available");
  expect(search?.output?.map((page) => page.title)).toContain("Installation");
  expect(find(message, "text")?.text).toContain("npx shadcn@latest add");
  expect(find(message, "tool-shortenAnswer")?.input?.summary).toContain("shadcn CLI");
});

test("a question about one component is answered with its page", async () => {
  const message = await answer([ask("What does Thinking do?")]);
  expect(find(message, "tool-searchDocs")?.output?.[0].title).toBe("Thinking");
  expect(find(message, "text")?.text).toContain("Thinking");
});

test("a question it can't answer says so", async () => {
  const message = await answer([ask("Who won the match?")]);
  expect(find(message, "tool-searchDocs")?.output).toEqual([]);
  expect(find(message, "text")?.text).toContain("I couldn't find that");
});

test.each([
  [true, "output-available", "nothing was sent to GitHub"],
  [false, "output-denied", "Nothing ran"],
])("opening an issue waits for approval (approved: %s)", async (approved, state, text) => {
  const question = ask("I want to report a bug");
  const waiting = await answer([question]);
  const request = find(waiting, "tool-openIssue")!;
  expect(request.state).toBe("approval-requested");
  expect(find(waiting, "text")).toBeUndefined(); // it stops there until the person decides

  // What useChat does when the card calls addToolApprovalResponse.
  const decided = {
    ...waiting,
    parts: waiting.parts.map((part) =>
      part === request ? { ...part, state: "approval-responded", approval: { id: request.approval!.id, approved } } : part,
    ),
  } as DemoMessage;
  const message = await answer([question, decided]);
  expect(find(message, "tool-openIssue")?.state).toBe(state);
  expect(find(message, "text")?.text).toContain(text);
});

/* Claude's API, without Claude: it thinks and answers in one go, and keeps what it was sent. */
function pretendToBeClaude() {
  const requests: { url: string; key: string | null; body: { model: string; messages: { role: string }[] } }[] = [];
  const block = (index: number, start: object, ...deltas: object[]) => [
    { type: "content_block_start", index, content_block: start },
    ...deltas.map((delta) => ({ type: "content_block_delta", index, delta })),
    { type: "content_block_stop", index },
  ];
  const events = [
    { type: "message_start", message: { id: "1", type: "message", role: "assistant", model: "claude", content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 1 } } },
    ...block(0, { type: "thinking", thinking: "", signature: "" }, { type: "thinking_delta", thinking: "Easy one." }, { type: "signature_delta", signature: "signed" }),
    ...block(1, { type: "text", text: "" }, { type: "text_delta", text: "Hello." }),
    { type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 2 } },
    { type: "message_stop" },
  ];
  vi.stubGlobal("fetch", async (url: URL | string, init: RequestInit) => {
    requests.push({ url: String(url), key: new Headers(init.headers).get("x-api-key"), body: JSON.parse(String(init.body)) });
    const body = events.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join("");
    return new Response(body, { headers: { "content-type": "text/event-stream" } });
  });
  return requests;
}

test("with a key, Claude answers, and remembers the conversation", async () => {
  vi.stubEnv("ANTHROPIC_API_KEY", "a-key");
  const requests = pretendToBeClaude();

  const first = await answer([ask("Hello?")]);
  expect(find(first, "reasoning")?.text).toBe("Easy one.");
  expect(find(first, "text")?.text).toBe("Hello.");
  expect(requests[0]).toMatchObject({ url: "https://api.anthropic.com/v1/messages", key: "a-key" });
  expect(requests[0].body.model).toBe("claude-haiku-5-5");

  await answer([ask("Hello?"), first, { ...ask("And now?"), id: "second" }]);
  expect(requests[1].body.messages.map((message) => message.role)).toEqual(["user", "assistant", "user"]);
});

test("with a key, one address can't spend it all", async () => {
  vi.stubEnv("ANTHROPIC_API_KEY", "a-key");
  pretendToBeClaude();
  const from = (address: string) =>
    POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "x-forwarded-for": address },
        body: JSON.stringify({ messages: [ask("Hello?")] }),
      }),
    );

  for (let request = 0; request < 20; request++) expect((await from("1.1.1.1")).status).toBe(200);
  const refused = await from("1.1.1.1");
  expect(refused.status).toBe(429);
  expect(await refused.text()).toContain("Try again in a few minutes");
  expect((await from("2.2.2.2")).status).toBe(200); // someone else isn't affected

  vi.advanceTimersByTime(10 * 60 * 1000);
  expect((await from("1.1.1.1")).status).toBe(200);
});

test("each refusal says why", async () => {
  for (const messages of ["hello", []]) expect((await post(messages)).status).toBe(400);

  const long = await post([ask("a".repeat(601))]);
  expect(long.status).toBe(400);
  expect(await long.text()).toContain("under 600 characters");
});

test("only the last questions reach the model", async () => {
  const talk = (index: number): DemoMessage[] => [
    { ...ask("Can I change the orange?"), id: `question-${index}` },
    { id: `answer-${index}`, role: "assistant", parts: [{ type: "text", text: "a".repeat(9_000) }] },
  ];
  // Ten long answers are over the limit, but the model only gets the last five and the new question.
  const conversation = Array.from({ length: 10 }, (_, index) => talk(index)).flat();
  expect((await post([...conversation, ask("Report a bug")])).status).toBe(200);
});
