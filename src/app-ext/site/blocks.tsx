import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass, cx } from "@/components/ui";
import { CtaLink, type Cta } from "./header";
import type { Faq, Feature, Item } from "./content";
import { Reveal } from "./reveal";
import { Visual } from "./visuals";

/** Page title block with the grid backdrop. */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
  media,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  children?: ReactNode;
  /** Large visual under the title. */
  media?: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="bg-grid mask-fade pointer-events-none absolute inset-0" aria-hidden />
      <div className={cx("relative mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pb-20 sm:pt-24", align === "center" && "text-center")}>
        <p className="animate-enter font-mono text-[11px] uppercase tracking-[0.2em] text-fg-3">{eyebrow}</p>
        <h1
          className={cx(
            "mt-4 max-w-3xl animate-enter text-balance text-[38px] font-semibold leading-[1.05] tracking-[-0.04em] [animation-delay:60ms] sm:text-[56px]",
            align === "center" && "mx-auto",
          )}
        >
          {title}
        </h1>
        {lead && (
          <p
            className={cx(
              "mt-5 max-w-2xl animate-enter text-pretty text-[17px] leading-relaxed text-fg-2 [animation-delay:120ms]",
              align === "center" && "mx-auto",
            )}
          >
            {lead}
          </p>
        )}
        {children && (
          <div className={cx("mt-8 flex animate-enter flex-wrap gap-3 [animation-delay:180ms]", align === "center" && "justify-center")}>
            {children}
          </div>
        )}
        {media && <div className="mx-auto mt-16 max-w-4xl animate-enter text-left [animation-delay:240ms] sm:mt-20">{media}</div>}
      </div>
    </section>
  );
}

export function Section({
  eyebrow,
  title,
  lead,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("mx-auto max-w-6xl px-5 py-24 sm:py-32", className)}>
      <Reveal className="max-w-2xl">
        {eyebrow && <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-3">{eyebrow}</p>}
        <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">{title}</h2>
        {lead && <p className="mt-4 text-pretty text-lg leading-relaxed text-fg-2">{lead}</p>}
      </Reveal>
      <Reveal className="mt-14 sm:mt-20">{children}</Reveal>
    </section>
  );
}

/**
 * The story: each point gets a big number, a short title, a line of copy and
 * its own animated visual, alternating sides on wide screens.
 */
export function Story({ items }: { items: Item[] }) {
  return (
    <div className="space-y-24 sm:space-y-36">
      {items.map((it, i) => (
        <Reveal
          key={it.title}
          className={cx(
            "grid items-center gap-10 lg:gap-20",
            i % 2 === 1 ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]" : "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]",
          )}
        >
          <div className={cx("max-w-md", i % 2 === 1 && "lg:order-2 lg:justify-self-end")}>
            <span className="font-mono text-sm text-fg-3">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-5 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">{it.title}</h3>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-fg-2">{it.body}</p>
            {it.href && (
              <Link href={it.href} className={buttonClass("secondary", "md", "group mt-8 gap-1.5")}>
                Learn more <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
          {it.visual && <Visual name={it.visual} />}
        </Reveal>
      ))}
    </div>
  );
}

/** Numbered steps in a row. */
export function Steps({ steps }: { steps: Item[] }) {
  return (
    <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} className="bg-surface p-6">
          <span className="font-mono text-xs text-fg-3">0{i + 1}</span>
          <h3 className="mt-4 font-semibold tracking-tight">{s.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-fg-2">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** Title and body cards in a tight grid. */
export function ItemGrid({ items }: { items: Item[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      {items.map((h) => (
        <li key={h.title} className="bg-surface p-6">
          <h3 className="text-[15px] font-semibold tracking-tight">{h.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-2">{h.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** Linked feature cards. */
export function FeatureCards({ features }: { features: Feature[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {features.map((f) => (
        <li key={f.slug}>
          <Link
            href={`/features/${f.slug}`}
            className="focus-ring group flex h-full flex-col rounded-xl border border-line bg-surface p-6 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-2"
          >
            <span className="grid size-9 place-items-center rounded-lg border border-line bg-canvas">
              <f.icon className="size-4" />
            </span>
            <h3 className="mt-5 font-semibold tracking-tight">{f.name}</h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-fg-2">{f.blurb}</p>
            <span className="mt-5 flex items-center gap-1.5 text-[13px] font-medium text-fg-2 transition-colors group-hover:text-fg">
              Learn more <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Accordion built on details/summary, so it works without JavaScript. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {faqs.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-medium transition-colors hover:bg-muted [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="size-4 shrink-0 text-fg-3 transition-transform duration-200 group-open:rotate-45" />
          </summary>
          <p className="px-5 pb-5 text-[15px] leading-relaxed text-fg-2">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** schema.org FAQPage markup for search engines. */
export function FaqJsonLd({ faqs }: { faqs: Faq[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Closing call to action band. */
export function CtaBand({ cta, title = "Your next event, sorted." }: { cta: Cta; title?: string }) {
  return (
    <section className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-balance text-3xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-2 text-[15px] text-fg-2">No app for guests. Free during early access.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <CtaLink cta={cta} className={buttonClass("primary", "lg")} />
          <Link href="/docs" className={buttonClass("secondary", "lg")}>
            Read the docs
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Long form text for legal and about pages. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 text-[15px] leading-relaxed text-fg-2 sm:py-20 [&_a]:text-fg [&_a]:underline [&_a]:decoration-line-2 [&_a]:underline-offset-4 hover:[&_a]:decoration-fg [&_h2]:mt-12 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-fg [&_h2:first-child]:mt-0 [&_li]:mt-2 [&_p]:mt-4 [&_strong]:font-medium [&_strong]:text-fg [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
      {children}
    </div>
  );
}
