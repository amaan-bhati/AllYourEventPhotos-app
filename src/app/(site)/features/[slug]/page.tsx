import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, FaqJsonLd, FaqList, FeatureCards, ItemGrid, PageHero, Section, Story } from "@/app-ext/site/blocks";
import { primaryCta } from "@/app-ext/site/config";
import { FEATURES, findFeature } from "@/app-ext/site/content";
import { CtaLink } from "@/app-ext/site/header";
import { Visual } from "@/app-ext/site/visuals";
import { buttonClass } from "@/components/ui";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => FEATURES.map((f) => ({ slug: f.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = findFeature((await params).slug);
  if (!f) return {};
  return { title: f.name, description: f.lead, alternates: { canonical: `/features/${f.slug}` } };
}

export default async function FeaturePage({ params }: Props) {
  const f = findFeature((await params).slug);
  if (!f) notFound();
  const cta = primaryCta();
  const others = FEATURES.filter((o) => o.slug !== f.slug).slice(0, 3);

  return (
    <>
      <PageHero eyebrow={f.eyebrow} title={f.title} lead={f.lead} media={<Visual name={f.visual} />}>
        <CtaLink cta={cta} className={buttonClass("primary", "lg")} />
        <Link href="/features" className={buttonClass("secondary", "lg")}>
          All features
        </Link>
      </PageHero>

      <Section eyebrow="How it works" title="Three steps, start to finish.">
        <Story items={f.steps} />
      </Section>

      <Section eyebrow="Details" title="The small things that make it feel right." className="border-t border-line">
        <ItemGrid items={f.highlights} />
      </Section>

      <Section eyebrow="FAQ" title={`${f.name}, answered.`} className="border-t border-line">
        <FaqList faqs={f.faqs} />
        <FaqJsonLd faqs={f.faqs} />
      </Section>

      <Section eyebrow="Keep exploring" title="More features" className="border-t border-line">
        <FeatureCards features={others} />
      </Section>

      <CtaBand cta={cta} />
    </>
  );
}
