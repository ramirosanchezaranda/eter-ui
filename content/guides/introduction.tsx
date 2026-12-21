import Link from "next/link";
import { site } from "@/lib/site";

export default function Introduction() {
  return (
    <>
      <p>
        eter-ui is an open-source set of React components for AI interfaces: messages, a composer,
        reasoning, tool approvals and sources. You add them with the shadcn CLI, so the code lands in
        your project and you can change any line of it.
      </p>

      <h2 id="why">Why another chat kit</h2>
      <p>
        Most AI interfaces look the same. eter-ui has its own visual language: notched shapes, elastic
        motion, and gestures you can stretch and pinch. It keeps the basics while doing it. Every
        gesture has a button or a keyboard alternative, and motion follows the reduced-motion setting.
      </p>

      <h2 id="status">Status</h2>
      <p>
        eter-ui is being built in public. Each component moves from <em>Planned</em> to{" "}
        <em>In progress</em> to <em>Ready</em>, and its page here shows where it is. The work is
        tracked in issues and pull requests on <a href={site.repo}>GitHub</a>.
      </p>

      <h2 id="stack">Stack</h2>
      <ul>
        <li>React 19 and TypeScript in strict mode.</li>
        <li>Tailwind CSS v4 and the shadcn registry.</li>
        <li>Radix UI for accessible primitives.</li>
        <li>Motion for springs and gestures.</li>
        <li>Vercel AI SDK and the Claude API for the live demo.</li>
      </ul>

      <h2 id="next">Next steps</h2>
      <ul>
        <li>
          <Link href="/docs/installation">Install a component</Link>
        </li>
        <li>
          <Link href="/docs/principles">Read the principles</Link>
        </li>
      </ul>
    </>
  );
}
