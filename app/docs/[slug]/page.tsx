import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { guides } from "@/content/guides";
import { ComponentDoc } from "@/components/site/component-doc";
import { DocPager } from "@/components/site/doc-pager";
import { PressLink, Reveal } from "@/components/site/motion";
import { Notched } from "@/registry/eter/notched/notched";
import { StatusBadge } from "@/components/site/status-badge";
import { docs, getDoc } from "@/lib/docs";
import { site } from "@/lib/site";

// Only the slugs listed in lib/docs.ts exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return docs.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) return {};
  return { title: doc.title, description: doc.description };
}

export default async function DocPage({ params }: PageProps<"/docs/[slug]">) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();

  const Guide = guides[slug];
  const sourcePath = doc.component ? "lib/docs.ts" : `content/guides/${slug}.tsx`;

  return (
    <Reveal key={doc.slug} large>
      <Notched as="article" className="px-5 py-8 [--notch-n:60px] md:px-10 md:py-12 md:[--notch-n:72px]">
        <PressLink
          href={`${site.repo}/blob/main/${sourcePath}`}
          className="absolute top-1.5 right-1.5 grid size-12 place-items-center rounded-full bg-brand text-brand-foreground shadow-brand md:size-[60px]"
        >
          <Pencil aria-hidden className="size-4" />
          <span className="sr-only">Edit this page on GitHub</span>
        </PressLink>

        <header className="pr-14 md:pr-20">
          <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{doc.section}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{doc.title}</h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground md:text-lg">{doc.description}</p>
          {doc.component ? <StatusBadge status={doc.component.status} className="mt-4" /> : null}
        </header>

        <div className="doc mt-8">
          {doc.component ? <ComponentDoc slug={doc.slug} spec={doc.component} /> : Guide ? <Guide /> : null}
        </div>

        <DocPager slug={doc.slug} />
      </Notched>
    </Reveal>
  );
}
