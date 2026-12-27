import type { ComponentType } from "react";
import type { ComponentSpec } from "@/lib/docs";
import { site } from "@/lib/site";
import { CodeBlock } from "./code-block";
import { ApprovalCardPreview } from "./previews/approval-card-preview";
import { ComposerPreview } from "./previews/composer-preview";
import { MessageActionsPreview } from "./previews/message-actions-preview";
import { MessagePreview } from "./previews/message-preview";
import { SourcesPreview } from "./previews/sources-preview";
import { StepsPreview } from "./previews/steps-preview";
import { ThinkingPreview } from "./previews/thinking-preview";
import { ToolCallPreview } from "./previews/tool-call-preview";

const previews: Partial<Record<string, ComponentType>> = {
  message: MessagePreview,
  "message-actions": MessageActionsPreview,
  composer: ComposerPreview,
  thinking: ThinkingPreview,
  steps: StepsPreview,
  "tool-call": ToolCallPreview,
  "approval-card": ApprovalCardPreview,
  sources: SourcesPreview,
};

export function ComponentDoc({ slug, spec }: { slug: string; spec: ComponentSpec }) {
  const Preview = previews[slug];

  return (
    <>
      {Preview ? (
        <div className="rounded-2xl bg-background p-4 inset-shadow-well md:p-8">
          <Preview />
        </div>
      ) : (
        <div className="grid h-56 place-items-center rounded-2xl bg-background inset-shadow-well">
          <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
            <span aria-hidden className="size-4 rounded-full bg-brand shadow-brand motion-safe:animate-pulse" />
            Preview coming soon
          </div>
        </div>
      )}

      <h2 id="installation">Installation</h2>
      <CodeBlock code={`npx shadcn@latest add ${site.url}/r/${slug}.json`} />
      {spec.status !== "ready" ? (
        <p className="text-muted-foreground">
          This command works once the component is ready. Follow the progress on{" "}
          <a href={site.repo}>GitHub</a>.
        </p>
      ) : null}

      <h2 id="usage">Usage</h2>
      <CodeBlock code={spec.usage} label={spec.status === "ready" ? "Example" : "Planned API"} />

      <h2 id="states">States</h2>
      <ul>
        {spec.states.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2 id="motion">Motion</h2>
      <ul>
        {spec.motion.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {spec.gesture ? (
        <>
          <h2 id="gesture">Gesture</h2>
          <p>{spec.gesture.name}</p>
          <p>
            <strong className="font-semibold">Without the gesture: </strong>
            {spec.gesture.alternative}
          </p>
        </>
      ) : null}

      <h2 id="accessibility">Accessibility</h2>
      <ul>
        {spec.accessibility.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}
