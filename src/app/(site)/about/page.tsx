import type { Metadata } from "next";
import { CtaBand, ItemGrid, PageHero, Section, Story } from "@/app-ext/site/blocks";
import { contact, primaryCta } from "@/app-ext/site/config";
import type { Item } from "@/app-ext/site/content";
import { Reveal } from "@/app-ext/site/reveal";

export const metadata: Metadata = {
  title: "About",
  description: "Why AllYourEventPhotos exists: event photos should reach the people in them, privately and without an app.",
  alternates: { canonical: "/about" },
};

const STORY: Item[] = [
  {
    title: "The folder nobody opens.",
    body: "After every big event the same thing happens. Thousands of photos land in one shared folder, the link goes round a WhatsApp group, and most guests give up after the first hundred thumbnails.",
    visual: "tree",
  },
  {
    title: "One selfie instead of four thousand thumbnails.",
    body: "So we flipped it. Guests do not search the folder, the folder searches for them. A selfie is compared against every face at the event and only their photos come back.",
    visual: "selfie",
  },
  {
    title: "Private, because faces are personal.",
    body: "Every event sits behind a link and a PIN. Selfies are never stored. Face data belongs to one event and is deleted with it. No ads, no tracking, no training on your photos.",
    visual: "privacy",
  },
  {
    title: "Open at the core.",
    body: "The engine is open source. Anyone can read how photos and faces are handled, and anyone can run it on their own server for free.",
    visual: "terminal",
  },
];

const PRINCIPLES: Item[] = [
  { title: "Guests first", body: "No app, no account, no friction. If a link works in WhatsApp, it works here." },
  { title: "Private by default", body: "Links, PINs and expiring media URLs, before anyone has to ask." },
  { title: "Delete means delete", body: "Files, previews and face records go together, for real." },
  { title: "Made for phones", body: "Most guests are on a phone at a venue with patchy signal. We design for that." },
  { title: "Honest pricing", body: "Free while we are in early access. Clear limits, no surprise bills later." },
  { title: "Open source", body: "The core is AGPL 3.0. Read it, audit it, run it yourself." },
];

export default function AboutPage() {
  const reach = contact();
  return (
    <>
      <PageHero
        eyebrow="About"
        title="Event photos should reach the people in them."
        lead="AllYourEventPhotos is a small, independent product built in India for conferences, college fests, offsites, weddings and every event that ends in a photo dump."
      />
      <section className="mx-auto max-w-6xl px-5 py-24 sm:py-36">
        <Story items={STORY} />
      </section>
      <Section eyebrow="Principles" title="What we will not compromise on." className="border-t border-line">
        <ItemGrid items={PRINCIPLES} />
      </Section>
      <section className="border-t border-line">
        <Reveal className="mx-auto max-w-6xl px-5 py-24 text-center sm:py-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-3">Say hello</p>
          <h2 className="mt-4 font-serif text-5xl leading-none sm:text-6xl">
            Questions, ideas, <em className="italic text-fg-2">an event coming up?</em>
          </h2>
          <a href={reach.href} className="mt-8 inline-block font-mono text-sm underline decoration-line-2 underline-offset-8 hover:decoration-fg">
            {reach.label}
          </a>
        </Reveal>
      </section>
      <CtaBand cta={primaryCta()} />
    </>
  );
}
