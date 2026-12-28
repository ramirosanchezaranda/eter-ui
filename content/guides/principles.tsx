import Link from "next/link";
import { CodeBlock } from "@/components/site/code-block";
import { site } from "@/lib/site";

const springs = [
  { name: "Snappy", stiffness: 420, damping: 20, use: "Answers to a pinch, the send button." },
  { name: "Elastic", stiffness: 380, damping: 18, use: "Release after a stretch; sliders and tabs going back." },
  { name: "Drop", stiffness: 260, damping: 11, use: "The bounciest one: pinned sources, message actions." },
  { name: "Soft", stiffness: 300, damping: 24, use: "Things that open: the composer notch, message levels." },
];

export default function Principles() {
  return (
    <>
      <h2 id="shape">Shape</h2>
      <p>
        Surfaces carry a notch: a corner cut out where an avatar, a button or a tab sits. The notch on
        this page holds the edit button. It is drawn with CSS <code>clip-path: shape()</code> on a
        background layer, so focus rings and content are never clipped. Browsers without{" "}
        <code>shape()</code> show a plain rounded card. To use the shape in your own surfaces:
      </p>
      <CodeBlock code={`npx shadcn@latest add ${site.url}/r/notched.json`} />

      <h2 id="depth">Depth</h2>
      <p>
        Surfaces rise from the ground with soft, stacked shadows. Areas inside a surface, like tiles and
        previews, sit carved into it and lift when you hover them. Orange elements carry their own
        colored glow. The scale is in <Link href="/docs/theming#elevation">Theming</Link>.
      </p>

      <h2 id="motion">Motion</h2>
      <p>Four spring presets cover the whole library.</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Preset</th>
            <th scope="col">Stiffness · damping</th>
            <th scope="col">Used for</th>
          </tr>
        </thead>
        <tbody>
          {springs.map((spring) => (
            <tr key={spring.name}>
              <th scope="row">{spring.name}</th>
              <td className="font-mono text-[13px]">
                {spring.stiffness} · {spring.damping}
              </td>
              <td>{spring.use}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>In Motion, each preset is a transition object:</p>
      <CodeBlock code={`const snappy = { type: "spring", stiffness: 420, damping: 20 };`} />

      <h2 id="blur">Blur</h2>
      <ol>
        <li>
          Eight pixels at most, only while something animates, and only on small things: a word, a chip, a
          message. A page or a section enters without it.
        </li>
        <li>
          When the animation ends the filter comes off. <code>blur(0px)</code> looks like nothing, but the
          browser still runs it on every frame. End on <code>sharp</code>, which removes it.
        </li>
        <li>Never on the text someone is reading: only on what comes in, goes out or stays behind.</li>
        <li>The final state is always sharp. Blurred text doesn&apos;t count as readable.</li>
      </ol>

      <h2 id="gestures">Gestures</h2>
      <p>
        Gestures are shortcuts, never the only way. Pinch, stretch, slide and swipe each have a visible
        control and a keyboard path, as WCAG asks: 2.5.1 (Pointer Gestures), 2.5.7 (Dragging Movements)
        and 2.1.1 (Keyboard). Every component page lists its alternative.
      </p>
      <p>
        Only letting go decides. If something interrupts a gesture, like a call, everything goes back to
        where it was.
      </p>

      <h2 id="reduced-motion">Reduced motion</h2>
      <p>
        When the system asks for reduced motion, springs jump to their final state, nothing blurs in or
        out, and loops stop. Nothing depends on the animation to make sense.
      </p>
    </>
  );
}
