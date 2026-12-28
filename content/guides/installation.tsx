import Link from "next/link";
import { CodeBlock } from "@/components/site/code-block";
import { site } from "@/lib/site";

const example = `import { Message } from "@/components/eter/message/message";

export default function Page() {
  return <Message role="assistant">Hello! How can I help?</Message>;
}`;

export default function Installation() {
  return (
    <>
      <h2 id="requirements">Requirements</h2>
      <p>React 19, Tailwind CSS v4 and a project set up with shadcn. If yours isn&apos;t, run:</p>
      <CodeBlock code="npx shadcn@latest init" />

      <h2 id="add">Add a component</h2>
      <p>Pass its URL to the shadcn CLI. Each component has its command on its page.</p>
      <CodeBlock code={`npx shadcn@latest add ${site.url}/r/message.json`} />
      <p>
        The files land in <code>components/eter</code>. The CLI also installs <code>motion</code> and{" "}
        <code>lucide-react</code>, and adds a few variables to your CSS. From there the code is yours:
        change it like any other file.
      </p>
      <CodeBlock code={example} />

      <h2 id="all">Add them all</h2>
      <CodeBlock code={`npx shadcn@latest add ${site.url}/r/all.json`} />

      <h2 id="github">From GitHub</h2>
      <p>The CLI can read the repository too, so this does the same:</p>
      <CodeBlock code={`npx shadcn@latest add ${site.repo.replace("https://github.com/", "")}/message`} />

      <h2 id="update">Update</h2>
      <p>
        Run the same command again. The CLI asks before it replaces a file you changed, and{" "}
        <code>--dry-run</code> shows what would change without touching anything.
      </p>

      <h2 id="tokens">Colors</h2>
      <p>
        Components follow the theme you already have, in light and in dark. To make them look like this
        site, see <Link href="/docs/theming">Theming</Link>.
      </p>
    </>
  );
}
