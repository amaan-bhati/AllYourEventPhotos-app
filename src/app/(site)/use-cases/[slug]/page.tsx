import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, FaqJsonLd, FaqList, FeatureCards, ItemGrid, PageHero, Section, Story } from "@/app-ext/site/blocks";
import { primaryCta } from "@/app-ext/site/config";
import { findFeature, findUseCase, USE_CASES, type Feature } from "@/app-ext/site/content";
import { CtaLink } from "@/app-ext/site/header";
import { Visual } from "@/app-ext/site/visuals";
import { buttonClass } from "@/components/ui";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => USE_CASES.map((u) => ({ slug: u.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = findUseCase((await params).slug);
  if (!u) return {};
  return { title: `For ${u.name.toLowerCase()}`, description: u.lead, alternates: { canonical: `/use-cases/${u.slug}` } };
}

export default async function UseCasePage({ params }: Props) {
  const u = findUseCase((await params).slug);
  if (!u) notFound();
  const cta = primaryCta();
  const features = u.features.map(findFeature).filter((f): f is Feature => !!f);

  return (
    <>
      <PageHero eyebrow={u.name} title={u.title} lead={u.lead} media={<Visual name={u.visual} />}>
        <CtaLink cta={cta} className={buttonClass("primary", "lg")} />
        <Link href="/use-cases" className={buttonClass("secondary", "lg")}>
          Other use cases
        </Link>
      </PageHero>

      <Section eyebrow="The problem" title="What usually happens to the photos.">
        <ItemGrid items={u.pains} />
      </Section>

      <Section eyebrow="How it helps" title="What changes with one link." className="border-t border-line">
        <Story items={u.how} />
      </Section>

      <Section eyebrow="Features" title="The parts you will use most." className="border-t border-line">
        <FeatureCards features={features} />
      </Section>

      <Section eyebrow="FAQ" title="Common questions" className="border-t border-line">
        <FaqList faqs={u.faqs} />
        <FaqJsonLd faqs={u.faqs} />
      </Section>

      <CtaBand cta={cta} />
    </>
  );
}
