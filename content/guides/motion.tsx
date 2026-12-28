import Link from "next/link";
import { CodeBlock } from "@/components/site/code-block";
import { PropsList } from "@/components/site/props-list";
import { LiveDropDemo, RollingNumberDemo, SilverShimmerDemo } from "@/components/site/previews/motion-showcase";
import { site } from "@/lib/site";

const inComponents = [
  { name: "Drop cursor", text: "While an answer streams, the drop is the cursor. When it ends, it flies into the notch.", slug: "message", where: "Message" },
  { name: "Bouncy versions", text: "Swipe between regenerated answers, with elastic edges and dots that stretch.", slug: "message", where: "Message" },
  { name: "Thought trail", text: "Each new thought arrives sharp; older ones rise and blur, then everything folds into the notch.", slug: "thinking", where: "Thinking" },
  { name: "Traveling drop", text: "A drop runs along a contour-line rail to the next step and spills into it.", slug: "steps", where: "Steps" },
  { name: "Chip to card", text: "A tool call starts as a pill and stretches into a card when results arrive. It shakes if it fails.", slug: "tool-call", where: "Tool Call" },
  { name: "Drop to the notch", text: "Slide the drop to approve: it stretches after your finger, flies into the notch and becomes the sparkle.", slug: "approval-card", where: "Approval Card" },
  { name: "Drop that breaks off", text: "Pull a source and its neck thins until it breaks. The drop becomes the button of a card.", slug: "sources", where: "Sources" },
  { name: "Drop that splits", text: "One drop comes apart into several, one for each action, and gathers back into one.", slug: "message-actions", where: "Message Actions" },
];

/* The three pieces can be installed on their own. */
function Install({ name }: { name: string }) {
  return (
    <>
      <CodeBlock code={`npx shadcn@latest add ${site.url}/r/${name}.json`} />
      <PropsList component={name} />
    </>
  );
}

export default function Motion() {
  return (
    <>
      <p>
        eter-ui&apos;s motion comes from eterCore&apos;s identity: the four-point sparkle ✦ of its logo,
        the halftone silver of its &quot;eC&quot;, the blue glow of its website and its reveal curve. These
        three pieces are shared by the components, and you can also use them on their own.
      </p>

      <h2 id="live-drop">Live drop</h2>
      <p>
        The orange drop from the notch is the AI&apos;s presence. It breathes when idle, stretches and
        squashes while thinking, sends rings of eterCore blue while listening, swells with the voice
        while speaking, and turns into eterCore&apos;s sparkle when done. It&apos;s an SVG with springs:
        no Rive file and no WebGL.
      </p>
      <LiveDropDemo />
      <Install name="live-drop" />

      <h2 id="rolling-number">Rolling number</h2>
      <p>
        Digits roll like a counter: seconds thinking, tokens, cost. Screen readers get the plain value;
        the columns are hidden from them.
      </p>
      <RollingNumberDemo />
      <Install name="rolling-number" />

      <h2 id="silver-shimmer">Silver shimmer</h2>
      <p>
        For anything still in progress. Instead of the usual gray gradient, a light sweeps across the
        halftone silver of eterCore&apos;s logo. Graphite on light surfaces (6:1 or more), silver on dark
        ones. With reduced motion the light stops.
      </p>
      <SilverShimmerDemo />
      <Install name="silver-shimmer" />

      <h2 id="curves">Curves</h2>
      <p>
        Four springs cover the components (see <Link href="/docs/principles#motion">Principles</Link>).
        For wipes and masks there&apos;s one more: <code>reveal</code>, eterCore&apos;s curve, a fast
        start with a long, soft landing (<code>cubic-bezier(0.23, 1, 0.75, 1)</code>, 0.8s).
      </p>

      <h2 id="in-components">In the components</h2>
      <ul>
        {inComponents.map((item) => (
          <li key={item.name}>
            <strong className="font-semibold">{item.name}</strong> (
            <Link href={`/docs/${item.slug}`}>{item.where}</Link>): {item.text}
          </li>
        ))}
      </ul>
    </>
  );
}
