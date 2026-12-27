import type { Metadata } from "next";
import { CtaBand, PageHero, Story } from "@/app-ext/site/blocks";
import { primaryCta } from "@/app-ext/site/config";
import { USE_CASES } from "@/app-ext/site/content";
import { CtaLink } from "@/app-ext/site/header";
import { buttonClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Use cases",
  description: "Corporate events, schools and colleges, weddings and photographers: every guest finds the photos they are in.",
  alternates: { canonical: "/use-cases" },
};

export default function UseCasesPage() {
  const cta = primaryCta();
  return (
    <>
      <PageHero
        eyebrow="Use cases"
        title="Built for the events that make the most photos."
        lead="Anywhere hundreds of people end up in thousands of photos, and everyone only wants theirs."
      >
        <CtaLink cta={cta} className={buttonClass("primary", "lg")} />
      </PageHero>
      <section className="mx-auto max-w-6xl px-5 py-24 sm:py-36">
        <Story items={USE_CASES.map((u) => ({ title: u.name, body: u.lead, visual: u.visual, href: `/use-cases/${u.slug}` }))} />
      </section>
      <CtaBand cta={cta} />
    </>
  );
}
