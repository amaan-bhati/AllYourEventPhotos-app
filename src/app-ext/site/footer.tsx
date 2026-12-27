import Link from "next/link";
import { GithubMark, Wordmark } from "@/components/ui";
import { brand } from "../brand";
import { COMPANY_LINKS, FEATURES, LEGAL_LINKS, USE_CASES } from "./content";

const COLUMNS = [
  { title: "Features", links: FEATURES.map((f) => ({ href: `/features/${f.slug}`, label: f.name })) },
  { title: "Use cases", links: USE_CASES.map((u) => ({ href: `/use-cases/${u.slug}`, label: u.name })) },
  { title: "Company", links: COMPANY_LINKS },
  { title: "Legal", links: LEGAL_LINKS },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1.2fr_2fr]">
        <div className="max-w-xs">
          <Link href="/" className="focus-ring inline-block rounded-md">
            <Wordmark className="text-[15px]" />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-fg-2">{brand.tagline} Private links, a PIN and selfie search.</p>
          <a
            href={brand.coreRepo}
            className="mt-5 inline-flex items-center gap-2 text-[13px] text-fg-3 transition-colors hover:text-fg"
          >
            <GithubMark className="size-3.5" /> Open source core
          </a>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-3">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[13px] text-fg-2 transition-colors hover:text-fg">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 font-mono text-[11px] text-fg-3">
          <span>{brand.name}. Made in India.</span>
          <span>No ads. No tracking. Selfies never stored.</span>
        </div>
      </div>
    </footer>
  );
}
