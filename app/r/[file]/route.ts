import { readFile } from "node:fs/promises";
import path from "node:path";
import { site } from "@/lib/site";
import registry from "@/registry.json";

/*
 * The registry the shadcn CLI installs from: /r/message.json, /r/composer.json…
 * registry.json says which files each component has; this adds their code. It runs once,
 * at build time, so what people install is always what's in the repository.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  // registry.json is the catalog, for `shadcn list` and `shadcn search`.
  return ["registry", ...registry.items.map((item) => item.name)].map((name) => ({ file: `${name}.json` }));
}

type Item = {
  name: string;
  registryDependencies?: string[];
  files?: { path: string; type: string; target: string }[];
};

export async function GET(_request: Request, { params }: RouteContext<"/r/[file]">) {
  const { file } = await params;
  if (file === "registry.json") return Response.json(registry);

  const item = (registry.items as Item[]).find(({ name }) => `${name}.json` === file);
  if (!item) return new Response("Not found", { status: 404 });

  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    // Components point to each other by URL. Off production, point to this same server.
    registryDependencies: item.registryDependencies?.map((url) => url.replace(registry.homepage, site.url)),
    files: await Promise.all(
      (item.files ?? []).map(async (source) => ({
        ...source,
        // Only read at build time, so there is nothing to trace for the server.
        content: await readFile(path.join(/* turbopackIgnore: true */ process.cwd(), source.path), "utf8"),
      })),
    ),
  });
}
