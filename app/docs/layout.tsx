import { DocsMobileNav, DocsNav } from "@/components/site/docs-nav";

export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 content-start gap-4 px-4 pb-16 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8 md:px-6">
      <aside className="hidden md:block">
        <div className="sticky top-20">
          <DocsNav />
        </div>
      </aside>
      <DocsMobileNav />
      <main>{children}</main>
    </div>
  );
}
