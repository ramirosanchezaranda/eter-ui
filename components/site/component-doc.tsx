import type { ComponentType } from "react";
import type { ComponentSpec } from "@/lib/docs";
import { site } from "@/lib/site";
import { CodeBlock } from "./code-block";
import { PropsList } from "./props-list";
import { ApprovalCardPreview } from "./previews/approval-card-preview";
import { ComposerPreview } from "./previews/composer-preview";
import { MessageActionsPreview } from "./previews/message-actions-preview";
import { MessagePreview } from "./previews/message-preview";
import { SourcesPreview } from "./previews/sources-preview";
import { StepsPreview } from "./previews/steps-preview";
import { ThinkingPreview } from "./previews/thinking-preview";
import { ToolCallPreview } from "./previews/tool-call-preview";

const previews: Record<string, ComponentType> = {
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
      <div className="rounded-2xl bg-background p-4 inset-shadow-well md:p-8">
        <Preview />
      </div>

      <h2 id="installation">Installation</h2>
      <CodeBlock code={`npx shadcn@latest add ${site.url}/r/${slug}.json`} />
      <p>
        It lands in <code>components/eter/{slug}</code>, with the pieces it needs next to it. You can{" "}
        <a href={`${site.repo}/tree/main/registry/eter/${slug}`}>read the source</a> first.
      </p>

      <h2 id="usage">Usage</h2>
      <CodeBlock code={spec.usage} />

      <h2 id="props">Props</h2>
      <PropsList component={slug} />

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
