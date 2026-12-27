import type { Metadata } from "next";
import { CtaBand, ItemGrid, PageHero, Section, Story } from "@/app-ext/site/blocks";
import { primaryCta } from "@/app-ext/site/config";
import type { Item } from "@/app-ext/site/content";
import { Visual } from "@/app-ext/site/visuals";
import { brand } from "@/app-ext/brand";
import { buttonClass, GithubMark } from "@/components/ui";

export const metadata: Metadata = {
  title: "Open source",
  description: "The AllYourEventPhotos core is open source under AGPL 3.0. Run the whole stack on your own server with one command.",
  alternates: { canonical: "/open-source" },
};

const STACK: Item[] = [
  { title: "Web app", body: "Next.js app with the dashboard, uploader, guest pages and share links." },
  { title: "Face service", body: "Python service that detects faces and builds the per event face index." },
  { title: "Postgres with pgvector", body: "Events, photos and face vectors, searched with cosine similarity." },
  { title: "S3 compatible storage", body: "Originals, thumbnails and previews, served through signed URLs." },
  { title: "Automatic HTTPS", body: "The production compose file ships with Caddy and free certificates." },
  { title: "AGPL 3.0", body: "Use it, change it, host it. If you offer it as a service, share your changes." },
];

const STEPS: Item[] = [
  { title: "Clone and configure.", body: "Copy the example env file and set your secrets. Every option is documented inline.", visual: "terminal" },
  { title: "Upload and let it index.", body: "Photos are processed on your own machine. Nothing leaves your server.", visual: "process" },
  { title: "Share like the hosted version.", body: "Same links, PINs, guest page and selfie search, under your own domain.", visual: "links" },
];

export default function OpenSourcePage() {
  return (
    <>
      <PageHero
        eyebrow="Open source"
        title="Run it on your own server."
        lead="The engine behind AllYourEventPhotos is open source. One command gives you the web app, face search, database and storage, with no storage limit."
        media={<Visual name="terminal" />}
      >
        <a href={brand.coreRepo} className={buttonClass("primary", "lg")}>
          <GithubMark className="size-4" /> View the core on GitHub
        </a>
        <a href={brand.appRepo} className={buttonClass("secondary", "lg")}>
          This site&apos;s source
        </a>
      </PageHero>
      <Section eyebrow="In the box" title="The whole stack, nothing hidden.">
        <ItemGrid items={STACK} />
      </Section>
      <Section eyebrow="Self-hosting" title="From clone to guests in an afternoon." className="border-t border-line">
        <Story items={STEPS} />
      </Section>
      <CtaBand cta={primaryCta()} title="Rather not run servers?" />
    </>
  );
}
