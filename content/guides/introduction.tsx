import Link from "next/link";
import { site } from "@/lib/site";

export default function Introduction() {
  return (
    <>
      <p>
        eter-ui is an open-source set of React components for AI interfaces: messages, a composer,
        reasoning, tool calls, approvals and sources. You add them with the shadcn CLI, so the code lands
        in your project and you can change any line of it.
      </p>

      <h2 id="why">Why another chat kit</h2>
      <p>
        Most AI interfaces look the same. eter-ui has its own visual language: notched shapes, elastic
        motion, and gestures you can stretch and pinch. It keeps the basics while doing it. Every
        gesture has a button or a keyboard alternative, and motion follows the reduced-motion setting.
      </p>

      <h2 id="demo">See them together</h2>
      <p>
        The <Link href="/demo">demo</Link> is a chat made with all of them: it thinks, searches these docs,
        asks before it acts and links its sources. Its{" "}
        <a href={`${site.repo}/tree/main/components/demo`}>code</a> is a good place to copy from.
      </p>

      <h2 id="stack">What they need</h2>
      <ul>
        <li>React 19 and Tailwind CSS v4, in a project set up with shadcn.</li>
        <li>
          Two packages, which the CLI installs: <code>motion</code> for the springs and{" "}
          <code>lucide-react</code> for the icons.
        </li>
        <li>
          No particular model or SDK: they take plain props. The names match the Vercel AI SDK where they
          can, so <code>Composer</code> takes the status of <code>useChat</code> as it is.
        </li>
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
