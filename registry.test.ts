import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { docs } from "./lib/docs";
import { getProps } from "./lib/props";
import registry from "./registry.json";

/*
 * registry.json is written by hand, so these tests check it against the code: a file or a
 * dependency left out would only show up in the project of whoever installs the component.
 */
type Item = (typeof registry.items)[number] & { files?: { path: string }[] } & {
  dependencies?: string[];
  registryDependencies?: string[];
};
const items = registry.items as Item[];
const nameOf = (url: string) => path.basename(url, ".json");

// Tests and stories stay here; everything else in registry/ is meant to be installed.
const source = readdirSync("registry/eter", { recursive: true, encoding: "utf8" })
  .filter((file) => /\.tsx?$/.test(file) && !/\.(stories|test)\.tsx?$/.test(file))
  .map((file) => path.posix.join("registry/eter", file.replaceAll(path.sep, "/")));

test("every file belongs to exactly one item", () => {
  const listed = items.flatMap((item) => (item.files ?? []).map((file) => file.path));
  expect(listed.sort()).toEqual(source.sort());
});

test.each(items.filter((item) => item.files))("$name brings everything it imports", (item) => {
  const imports = item.files!.flatMap((file) =>
    [...readFileSync(file.path, "utf8").matchAll(/ from "([^"]+)";$/gm)].map(([, specifier]) => specifier),
  );
  const packages = imports.filter((specifier) => /^[a-z]/.test(specifier)).map((specifier) => specifier.split("/")[0]);
  const siblings = imports.filter((specifier) => specifier.startsWith("@/registry/")).map((specifier) => specifier.split("/")[3]);

  expect([...new Set(packages)].filter((name) => name !== "react").sort()).toEqual([...(item.dependencies ?? [])].sort());
  // Tokens are used in class names and not imported, so they're checked below.
  expect([...new Set(siblings)].sort()).toEqual(
    (item.registryDependencies ?? []).map(nameOf).filter((name) => name !== "tokens").sort(),
  );
});

test.each(["tokens", "theme"])("the %s people install are the ones on this site", (name) => {
  const css = readFileSync("app/globals.css", "utf8").replace(/\s+/g, " ");
  const dark = css.slice(css.indexOf(".dark {"), css.indexOf("}", css.indexOf(".dark {")));
  const { cssVars } = items.find((item) => item.name === name) as unknown as {
    cssVars: Record<"theme" | "light" | "dark", Record<string, string>>;
  };
  for (const [token, value] of Object.entries({ ...cssVars.theme, ...cssVars.light })) {
    expect(css).toContain(`--${token}: ${value};`);
  }
  // A token that isn't in .dark has the same value in both themes.
  for (const [token, value] of Object.entries(cssVars.dark)) {
    expect(dark.includes(`--${token}:`) ? dark : css).toContain(`--${token}: ${value};`);
  }
});

test("items that use a token depend on the tokens", () => {
  const usesTokens = (item: Item) =>
    item.files?.some((file) =>
      /(bg|text|border|fill|shadow)-brand|var\(--(brand|glow)\)|shadow-(notch|well)|animate-silver/.test(readFileSync(file.path, "utf8")),
    );
  const missing = items.filter(
    (item) => usesTokens(item) && !(item.registryDependencies ?? []).map(nameOf).includes("tokens"),
  );
  expect(missing.map((item) => item.name)).toEqual([]);
});

test.each(docs.filter((doc) => doc.component))("the docs of $title match its code", ({ slug, description, component }) => {
  const item = items.find(({ name }) => name === slug);
  expect(item?.description).toBe(description);

  // The example imports components that exist, from the place where the CLI leaves them.
  const imports = [...component!.usage.matchAll(/^import \{ (\w+) \} from "@\/components\/(eter\/.+)";$/gm)];
  expect(imports.length).toBeGreaterThan(0);
  for (const [, name, file] of imports) {
    expect(readFileSync(`registry/${file}.tsx`, "utf8")).toContain(`export function ${name}(`);
  }
});

test("every prop is explained", () => {
  const types = items.flatMap((item) => getProps(item.name));
  expect(types.map((type) => type.name)).toContain("Message");
  const missing = types.flatMap(({ name, props }) => props.filter((prop) => !prop.description).map((prop) => `${name}.${prop.name}`));
  expect(missing).toEqual([]);
});
