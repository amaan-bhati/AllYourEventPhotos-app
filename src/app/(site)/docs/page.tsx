import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DOC_GROUPS, DOCS } from "@/app-ext/site/docs";
import { Reveal } from "@/app-ext/site/reveal";
import { Visual } from "@/app-ext/site/visuals";

export const metadata: Metadata = {
  title: "Docs",
  description: "How to create events, upload photos, share links with a PIN, set up the guest page, find your photos and self-host.",
  alternates: { canonical: "/docs" },
};

export default function DocsIndex() {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-3">Docs</p>
      <h1 className="mt-3 text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">Everything you need to run an event.</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fg-2">
        Short guides for hosts and guests, plus how to run the open source core yourself.
      </p>
      <Reveal className="mt-10">
        <Visual name="event" />
      </Reveal>
      <div className="mt-14 space-y-12">
        {DOC_GROUPS.map((g) => (
          <Reveal key={g}>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-3">{g}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {DOCS.filter((d) => d.group === g).map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/docs/${d.slug}`}
                    className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-2"
                  >
                    <span className="font-medium">{d.title}</span>
                    <span className="mt-1.5 flex-1 text-sm leading-relaxed text-fg-2">{d.summary}</span>
                    <ArrowRight className="mt-4 size-4 text-fg-3 transition-all group-hover:translate-x-0.5 group-hover:text-fg" />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
