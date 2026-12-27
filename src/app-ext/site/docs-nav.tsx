"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui";
import { DOC_GROUPS, DOCS } from "./docs";

/** Docs sidebar on desktop, a collapsible menu on phones. */
export function DocsNav() {
  const path = usePathname();
  const current = DOCS.find((d) => path === `/docs/${d.slug}`);

  const list = (
    <nav className="space-y-7">
      {DOC_GROUPS.map((g) => (
        <div key={g}>
          <p className="px-3 font-mono text-[11px] uppercase tracking-[0.18em] text-fg-3">{g}</p>
          <ul className="mt-2 space-y-0.5">
            {DOCS.filter((d) => d.group === g).map((d) => {
              const on = current?.slug === d.slug;
              return (
                <li key={d.slug}>
                  <Link
                    href={`/docs/${d.slug}`}
                    className={cx(
                      "block rounded-lg px-3 py-1.5 text-[13px] transition-colors",
                      on ? "bg-muted font-medium text-fg" : "text-fg-2 hover:bg-muted/60 hover:text-fg",
                    )}
                  >
                    {d.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      <details className="group mb-8 rounded-xl border border-line bg-surface lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          {current?.title ?? "Docs menu"}
          <ChevronDown className="size-4 text-fg-3 transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-line p-3">{list}</div>
      </details>
      <aside className="sticky top-24 hidden max-h-[calc(100svh-7rem)] overflow-y-auto pb-10 lg:block">{list}</aside>
    </>
  );
}
