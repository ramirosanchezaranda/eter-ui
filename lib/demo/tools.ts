import { tool, type InferUITools, type UIMessage } from "ai";
import { z } from "zod";
import type { Step } from "@/registry/eter/steps/steps";
import { searchDocs } from "./search-docs";

const ISSUE_STEPS = ["Look for duplicates", "Write the issue", "Label it"];

// What the assistant can do. The real model and the scripted one use the same tools.
export const tools = {
  searchDocs: tool({
    description: "Search eter-ui's documentation. Use it before you answer any question about eter-ui.",
    inputSchema: z.object({ query: z.string().describe("A few keywords, in English") }),
    execute: async ({ query }) => searchDocs(query),
  }),

  openIssue: tool({
    description: "Open an issue in eter-ui's GitHub repository. The person approves it before it runs.",
    inputSchema: z.object({
      title: z.string().describe("Under 60 characters"),
      body: z.string().describe("What happens, and what should happen"),
    }),
    // A demo: it goes through the steps, but nothing is sent to GitHub.
    // Each yield replaces the last one in the chat, so the steps light up one by one.
    async *execute() {
      for (let done = 0; done <= ISSUE_STEPS.length; done++) {
        const steps = ISSUE_STEPS.map(
          (label, index): Step => ({ label, status: index < done ? "done" : index === done ? "active" : "pending" }),
        );
        yield { steps, sent: false };
        if (done < ISSUE_STEPS.length) await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    },
  }),

  // The shorter versions of an answer come from the model, in the same reply. That's why
  // pinching a message never has to wait.
  shortenAnswer: tool({
    description: "Call it once, right after you write an answer, with two shorter versions of it.",
    inputSchema: z.object({
      summary: z.string().describe("The answer in one short sentence"),
      steps: z.array(z.string()).describe("The answer as 2 to 4 steps or points, a few words each"),
    }),
    execute: async () => "Done",
  }),
};

export type DemoMessage = UIMessage<never, never, InferUITools<typeof tools>>;
