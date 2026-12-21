import Link from "next/link";
import { CodeBlock } from "@/components/site/code-block";
import { site } from "@/lib/site";

export default function Installation() {
  return (
    <>
      <h2 id="requirements">Requirements</h2>
      <ul>
        <li>React 19.</li>
        <li>Tailwind CSS v4.</li>
        <li>A project set up with shadcn. If yours isn&apos;t, run:</li>
      </ul>
      <CodeBlock code="npx shadcn@latest init" />

      <h2 id="add">Add a component</h2>
      <p>Pass the component&apos;s registry URL to the shadcn CLI:</p>
      <CodeBlock code={`npx shadcn@latest add ${site.url}/r/message.json`} />
      <p>
        The CLI copies the component into your project and installs what it needs. From there the code
        is yours: change it like any other file.
      </p>
      <p className="text-muted-foreground">
        The registry goes live with the first component. Until then, this command returns a 404.
      </p>

      <h2 id="tokens">Tokens</h2>
      <p>
        Components use the standard shadcn CSS variables, so they follow your theme. They add two of
        their own, <code>--brand</code> and <code>--brand-foreground</code>, for the accent color. See{" "}
        <Link href="/docs/theming">Theming</Link>.
      </p>
    </>
  );
}
