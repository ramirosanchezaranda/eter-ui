import { CodeBlock } from "@/components/site/code-block";
import { site } from "@/lib/site";

// Contrast is the lowest of the two themes, on the ground or on a card.
const colors = [
  { token: "--background", light: "#ececf1", dark: "#0e0e11", use: "The ground behind every surface." },
  { token: "--card", light: "#ffffff", dark: "#1b1b20", use: "Surfaces: messages, cards, the composer." },
  { token: "--foreground", light: "#111113", dark: "#f4f4f7", use: "Text and primary buttons. 15.6:1." },
  { token: "--muted-foreground", light: "#5c5c67", dark: "#a5a5b1", use: "Secondary text. 5.6:1." },
  { token: "--border", light: "#dcdce3", dark: "#33333b", use: "Dividers and inputs." },
  { token: "--ring", light: "#d93a10", dark: "#ff6b42", use: "Focus rings. 3.9:1, above the 3:1 minimum." },
  { token: "--brand", light: "#ff4a1c", dark: "#ff4a1c", use: "The accent. Always with dark text: 5.6:1. White on it fails (3.4:1)." },
  { token: "--glow", light: "#82aaff", dark: "#82aaff", use: "eterCore blue, for glows and rings only: 2.3:1 on white, never text on light." },
];

// Full class names, so Tailwind can find them in this file.
const elevation = [
  { token: "--shadow-xs", preview: "bg-card shadow-xs", use: "Badges and small controls." },
  { token: "--shadow-sm", preview: "bg-card shadow-sm", use: "Buttons, and tiles on a surface." },
  { token: "--shadow-md", preview: "bg-card shadow-md", use: "Surfaces on the ground, and tiles on hover." },
  { token: "--shadow-lg", preview: "bg-card shadow-lg", use: "Things that float: menus and dialogs." },
  { token: "--shadow-brand", preview: "bg-brand shadow-brand", use: "Orange buttons, with a colored glow." },
  { token: "--inset-shadow-well", preview: "bg-background inset-shadow-well", use: "Areas carved into a surface: tiles, previews." },
];

export default function Theming() {
  return (
    <>
      <p>
        eter-ui uses the standard shadcn CSS variables, plus <code>--brand</code> and{" "}
        <code>--brand-foreground</code>. Change them in your global CSS and every component follows, in
        light and in dark. Contrast ratios are checked against WCAG AA.
      </p>
      <p>
        Components take the colors your project already has. If you want them to look like this site, install
        the theme too. It replaces your colors, radius and shadows:
      </p>
      <CodeBlock code={`npx shadcn@latest add ${site.url}/r/theme.json`} />

      <h2 id="colors">Colors</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Use</th>
          </tr>
        </thead>
        <tbody>
          {colors.map((color) => (
            <tr key={color.token}>
              <th scope="row" className="font-mono text-[13px] font-normal whitespace-nowrap">
                {color.token}
                {[color.light, color.dark].map((value, index) => (
                  <span key={index} className="mt-1 flex items-center gap-2 text-muted-foreground">
                    <span
                      aria-hidden
                      className="size-4 shrink-0 rounded-full ring-1 ring-border"
                      style={{ background: value }}
                    />
                    {value}
                    <span className="sr-only">{index === 0 ? " in light" : " in dark"}</span>
                  </span>
                ))}
              </th>
              <td>{color.use}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 id="elevation">Elevation</h2>
      <p>
        Depth comes from stacked shadows tinted with the ink color, never pure black: a tight one for
        the edge and wider ones for distance. They replace Tailwind&apos;s default shadow scale, so{" "}
        <code>shadow-sm</code> in any shadcn component uses them too.
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Use</th>
          </tr>
        </thead>
        <tbody>
          {elevation.map((level) => (
            <tr key={level.token}>
              <th scope="row" className="font-mono text-[13px] font-normal whitespace-nowrap">
                {level.token}
                <span aria-hidden className={`mt-2 block h-6 w-12 rounded-lg ${level.preview}`} />
              </th>
              <td>{level.use}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Notched surfaces use <code>--shadow-notch</code>, cast by two boxes hidden behind the shape, one
        on each side of the notch. A <code>drop-shadow()</code> filter would follow the outline too, but
        the browser recalculates it on every frame of anything that moves on the card.
      </p>

      <h2 id="type">Type</h2>
      <p>
        Inter Tight for text and Geist Mono for code, labels and numbers, both loaded with{" "}
        <code>next/font</code>.
      </p>

      <h2 id="radius">Radius</h2>
      <p>
        <code>--radius</code> is <code>1rem</code>. Large surfaces use 24px and controls are fully
        round, so the notches read as cut-outs and not as corners.
      </p>
    </>
  );
}
