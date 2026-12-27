import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

export function CodeBlock({ code }: { code: string }) {
  const command = !code.includes("\n");
  return (
    <div className="my-4 flex items-start rounded-2xl bg-[#111113] text-[#f4f4f7] shadow-md inset-shadow-[0_1px_0_rgb(255_255_255/0.08)] dark:bg-background">
      <pre
        tabIndex={command ? undefined : 0} // so the keyboard can scroll the long lines too
        className={cn(
          "min-w-0 flex-1 rounded-l-2xl p-4 font-mono text-[13px] leading-6",
          // A command wraps to be read whole. Code keeps its lines.
          command ? "[overflow-wrap:anywhere] whitespace-pre-wrap" : "overflow-x-auto",
        )}
      >
        <code>{code}</code>
      </pre>
      <div className="p-3">
        <CopyButton value={code} />
      </div>
    </div>
  );
}
