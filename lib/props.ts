import { readFileSync } from "node:fs";
import path from "node:path";
import registry from "@/registry.json";

export type Prop = { name: string; type: string; required: boolean; description: string };

const TYPE = /^export type (\w+) = (?:[^{]+& )?\{\n([^]*?)^\};/gm;
const PROP = /(?:^ {2}\/\*\* (.+) \*\/\n)?^ {2}(\w+)(\?)?: (.+);$/gm;
const VALUES = /^export type (\w+) = (".+");$/gm;
const OBVIOUS = ["className", "ref"]; // every component takes them, and they need no explanation

/*
 * What a component takes, read from its own code when the site is built: the types it
 * exports and the comment on each prop. So these tables can't go out of date.
 */
export function getProps(component: string) {
  const files: { path: string }[] = registry.items.find((item) => item.name === component)?.files ?? [];
  const code = files
    .map((file) => readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), file.path), "utf8"))
    .join("\n");
  // MessageLevel says less than "summary" | "steps" | "full".
  const values = new Map([...code.matchAll(VALUES)].map(([, name, list]) => [name, list]));

  return [...code.matchAll(TYPE)].map(([, name, body]) => ({
    name: name.replace(/Props$/, ""),
    props: [...body.matchAll(PROP)]
      .map(
        ([, description = "", name, optional, type]): Prop => ({
          name,
          type: values.get(type) ?? type,
          required: !optional,
          description,
        }),
      )
      .filter((prop) => !OBVIOUS.includes(prop.name)),
  }));
}
