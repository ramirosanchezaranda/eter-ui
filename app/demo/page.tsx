import type { Metadata } from "next";
import { Chat } from "@/components/demo/chat";

export const metadata: Metadata = {
  title: "Demo",
  description: "A chat made only with eter-ui: reasoning, tools, approvals, sources and answers you can pinch.",
};

export default function DemoPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-2xl flex-col px-4">
      {/* Known when the site is built: on Vercel, a new key only reaches new deployments anyway. */}
      <Chat live={Boolean(process.env.ANTHROPIC_API_KEY)} />
    </main>
  );
}
