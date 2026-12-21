import { CopyButton } from "./copy-button";

export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="relative my-4 overflow-hidden rounded-2xl bg-primary text-primary-foreground shadow-md inset-shadow-[0_1px_0_rgb(255_255_255/0.08)]">
      {label ? (
        <div className="border-b border-white/10 px-4 py-2.5 font-mono text-xs text-white/60">{label}</div>
      ) : null}
      <pre className="overflow-x-auto p-4 pr-14 font-mono text-[13px] leading-6">
        <code>{code}</code>
      </pre>
      <div className="absolute top-1.5 right-1.5">
        <CopyButton value={code} />
      </div>
    </div>
  );
}
