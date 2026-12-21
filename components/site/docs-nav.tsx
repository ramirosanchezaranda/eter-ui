"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { docs, getSections } from "@/lib/docs";
import { cn } from "@/lib/utils";

export function DocsNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Docs" className="flex flex-col gap-6 text-sm">
      {getSections().map((section) => (
        <div key={section.title}>
          <p className="mb-2 px-3 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
            {section.title}
          </p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((doc) => {
              const href = `/docs/${doc.slug}`;
              const active = pathname === href;
              return (
                <li key={doc.slug}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-3 py-1.5 transition-colors hover:bg-card",
                      active && "bg-card font-medium shadow-sm",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn("size-1.5 rounded-full", active ? "bg-brand" : "bg-transparent")}
                    />
                    {doc.title}
                    {doc.component?.status === "planned" ? (
                      <span className="ml-auto text-[11px] text-muted-foreground">Soon</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* On small screens the nav lives in a disclosure. Keying it by path closes it after navigating. */
export function DocsMobileNav() {
  const pathname = usePathname();
  const current = docs.find((doc) => `/docs/${doc.slug}` === pathname);

  return (
    <details key={pathname} className="group rounded-3xl bg-card shadow-sm md:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-sm font-medium [&::-webkit-details-marker]:hidden">
        <span>
          <span className="sr-only">Docs menu, current page: </span>
          {current?.title ?? "Menu"}
        </span>
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-2 pb-4">
        <DocsNav />
      </div>
    </details>
  );
}
