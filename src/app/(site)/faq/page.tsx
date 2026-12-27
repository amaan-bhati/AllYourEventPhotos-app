import type { Metadata } from "next";
import { CtaBand, FaqJsonLd, FaqList, PageHero } from "@/app-ext/site/blocks";
import { primaryCta } from "@/app-ext/site/config";
import { FEATURES, SITE_FAQS } from "@/app-ext/site/content";
import { Reveal } from "@/app-ext/site/reveal";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about selfie search, privacy, PINs, file types, pricing and self-hosting.",
  alternates: { canonical: "/faq" },
};

const GROUPS = [{ title: "General", faqs: SITE_FAQS }, ...FEATURES.map((f) => ({ title: f.name, faqs: f.faqs }))];

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions, answered." lead="Everything hosts and guests usually ask before their first event." />
      <div className="mx-auto max-w-3xl space-y-16 px-5 py-24 sm:py-32">
        {GROUPS.map((g) => (
          <Reveal key={g.title}>
            <h2 className="mb-6 text-xl font-semibold tracking-tight">{g.title}</h2>
            <FaqList faqs={g.faqs} />
          </Reveal>
        ))}
      </div>
      <FaqJsonLd faqs={GROUPS.flatMap((g) => g.faqs)} />
      <CtaBand cta={primaryCta()} />
    </>
  );
}
