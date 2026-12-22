const colors = [
  { token: "--background", value: "#ececf1", use: "The ground behind every surface." },
  { token: "--card", value: "#ffffff", use: "Surfaces: messages, cards, the composer." },
  { token: "--foreground", value: "#111113", use: "Text and primary buttons. 16:1 on the ground." },
  { token: "--muted-foreground", value: "#5c5c67", use: "Secondary text. 5.6:1 on the ground." },
  { token: "--border", value: "#dcdce3", use: "Dividers and inputs." },
  { token: "--brand", value: "#ff4a1c", use: "The accent. Always with dark text: 5.6:1. White on it fails (3.4:1)." },
  { token: "--ring", value: "#d93a10", use: "Focus rings. 3.9:1 on the ground, above the 3:1 minimum." },
  { token: "--glow", value: "#82aaff", use: "eterCore blue, for glows and rings only: 2.3:1 on white, never text on light." },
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
        <code>--brand-foreground</code>. Change them in your global CSS and every component follows.
        Contrast ratios are checked against WCAG AA.
      </p>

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
                <span className="mt-1 flex items-center gap-2 text-muted-foreground">
                  <span
                    aria-hidden
                    className="size-4 shrink-0 rounded-full ring-1 ring-border"
                    style={{ background: color.value }}
                  />
                  {color.value}
                </span>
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
        Notched surfaces use <code>--notch-shadow</code>, cast by two boxes hidden behind the shape, one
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
