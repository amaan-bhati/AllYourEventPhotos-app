import type { Metadata } from "next";
import { CtaBand, PageHero, Story } from "@/app-ext/site/blocks";
import { primaryCta } from "@/app-ext/site/config";
import { FEATURES } from "@/app-ext/site/content";
import { CtaLink } from "@/app-ext/site/header";
import { buttonClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Features",
  description: "Events and sub-events, private share links with a PIN, face detection, selfie search and a guest page made for phones.",
  alternates: { canonical: "/features" },
};

export default function FeaturesPage() {
  const cta = primaryCta();
  return (
    <>
      <PageHero
        eyebrow="Features"
        title="Everything between the last photo and the last guest."
        lead="Six pieces that turn a four thousand photo folder into a page every guest can use in ten seconds."
      >
        <CtaLink cta={cta} className={buttonClass("primary", "lg")} />
      </PageHero>
      <section className="mx-auto max-w-6xl px-5 py-24 sm:py-36">
        <Story items={FEATURES.map((f) => ({ title: f.name, body: f.lead, visual: f.visual, href: `/features/${f.slug}` }))} />
      </section>
      <CtaBand cta={cta} />
    </>
  );
}
