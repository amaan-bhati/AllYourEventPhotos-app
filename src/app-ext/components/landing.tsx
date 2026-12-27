import { ArrowRight, Clock3, EyeOff, Lock, Trash2 } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/client-ui";
import { buttonClass, GithubMark } from "@/components/ui";
import { brand } from "../brand";
import { CtaBand, FaqList, FeatureCards, Story } from "../site/blocks";
import { FEATURES, SITE_FAQS, USE_CASES, type Item } from "../site/content";
import { HeroStory } from "../site/hero-story";
import { Reveal } from "../site/reveal";
import { CtaLink, type Cta } from "../site/header";

const STEPS: Item[] = [
  {
    title: "Upload the whole shoot once.",
    body: "Drop every photo and video from the photographer. Sub-events like Day 1, Workshops and the After party keep it sorted.",
    visual: "upload",
  },
  {
    title: "Share one link on WhatsApp.",
    body: "Or print the QR at the venue. A four digit PIN keeps strangers out, and nobody needs an app.",
    visual: "chat",
  },
  {
    title: "Guests take a selfie. That's it.",
    body: "Every photo they are in, ready to save in seconds. The selfie is compared in memory and thrown away.",
    visual: "selfie",
  },
];

const PRIVACY = [
  { icon: EyeOff, text: "Selfies are matched in memory and never saved." },
  { icon: Lock, text: "Photo URLs are signed and expire after a few hours." },
  { icon: Trash2, text: "Delete an event and every file and face record goes with it." },
  { icon: Clock3, text: "Free events expire on their own. Guests see the date." },
];

const SELF_HOST = `git clone ${brand.coreRepo}\ncd AllYourEventPhotos-core && docker compose up -d`;

export function Landing({ cta }: { cta: Cta }) {
  return (
    <div className="min-h-full">
      <section className="relative overflow-hidden">
        <div className="bg-grid mask-fade pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-16 text-center sm:pt-24">
          <Link
            href="/open-source"
            className="inline-flex animate-enter items-center gap-2 rounded-full border border-line-2 bg-surface/80 py-1 pl-1 pr-3 text-[13px] text-fg-2 backdrop-blur transition-colors hover:border-fg-3 hover:text-fg"
          >
            <span className="rounded-full bg-fg px-2 py-0.5 font-mono text-[11px] text-canvas">AGPL</span>
            Open source. Self-host it free
            <ArrowRight className="size-3" />
          </Link>
          <h1 className="mx-auto mt-6 max-w-3xl animate-enter text-balance text-[42px] font-semibold leading-[1.05] tracking-[-0.04em] [animation-delay:60ms] sm:text-[64px]">
            Every guest gets every photo they are in.
          </h1>
          <p className="mx-auto mt-5 max-w-xl animate-enter text-pretty text-[17px] leading-relaxed text-fg-2 [animation-delay:120ms]">
            No more 4,000 photo Drive folders. Upload the event once. Guests open a link, type the PIN, take a
            selfie and get only their photos.
          </p>
          <div className="mt-8 flex animate-enter flex-wrap items-center justify-center gap-3 [animation-delay:180ms]">
            <CtaLink cta={cta} className={buttonClass("primary", "lg")} />
            <Link href="/features" className={buttonClass("secondary", "lg")}>
              See all features
            </Link>
          </div>
          <p className="mt-4 animate-enter font-mono text-xs text-fg-3 [animation-delay:220ms]">
            1 GB free · no sign up for guests
          </p>

          <div className="mt-16">
            <HeroStory />
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-28 sm:py-36">
          <Reveal className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-fg-3">How it works</p>
            <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">
              From the last photo to every guest, in three steps.
            </h2>
          </Reveal>
          <div className="mt-20 sm:mt-28">
            <Story items={STEPS} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24">
        <div className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-wider text-fg-3">Features</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Everything between the last photo and the last guest.</h2>
        </div>
        <div className="mt-10">
          <FeatureCards features={FEATURES} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-wider text-fg-3">Two links per event</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">You decide who sees what.</h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <LinkCard
            label="Find my photos"
            tag="selfie only"
            path="/s/k3Jx9…"
            body="For most guests. They only ever see the photos they appear in."
          />
          <LinkCard
            label="Full gallery"
            tag="gallery + selfie"
            path="/s/Qm7pL…"
            body="For family and close friends. Browse every sub-event, plus selfie search."
          />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-fg-3">Privacy</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Faces are personal. We treat them that way.</h2>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
            {PRIVACY.map((p) => (
              <li key={p.text} className="bg-surface p-5">
                <p.icon className="size-4 text-fg-2" />
                <p className="mt-3 text-[15px] leading-relaxed">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-wider text-fg-3">Use cases</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Built for the events that make the most photos.</h2>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {USE_CASES.map((u) => (
              <li key={u.slug}>
                <Link
                  href={`/use-cases/${u.slug}`}
                  className="focus-ring group flex h-full flex-col rounded-xl border border-line bg-surface p-6 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-2"
                >
                  <u.icon className="size-5 text-fg-2" />
                  <h3 className="mt-5 font-semibold tracking-tight">{u.name}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-fg-2">{u.blurb}</p>
                  <ArrowRight className="mt-5 size-4 text-fg-3 transition-all group-hover:translate-x-0.5 group-hover:text-fg" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 md:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-fg-3">Open source</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Run it on your own server.</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-fg-2">
              This app is built on {brand.name} core. One command gives you the whole stack with no storage limit:
              web app, face search, Postgres and S3 storage.
            </p>
            <a href={brand.coreRepo} className={buttonClass("secondary", "md", "mt-6")}>
              <GithubMark className="size-4" /> View on GitHub
            </a>
          </div>
          <div className="relative overflow-hidden rounded-xl border border-line bg-canvas">
            <div className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-[11px] text-fg-3">
              <span>terminal</span>
              <CopyButton value={SELF_HOST} className="-mr-2 size-7" />
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
              <code>
                <span className="text-fg-3">$ </span>git clone github.com/amaan-bhati/AllYourEventPhotos-core{"\n"}
                <span className="text-fg-3">$ </span>cd AllYourEventPhotos-core{"\n"}
                <span className="text-fg-3">$ </span>docker compose up -d{"\n"}
                <span className="text-ok">✓</span> <span className="text-fg-2">web, face, db, storage running on :3000</span>
              </code>
            </pre>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="font-mono text-xs uppercase tracking-wider text-fg-3">FAQ</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">Questions hosts ask first.</h2>
            </div>
            <Link href="/faq" className={buttonClass("ghost", "sm")}>
              All questions <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-10">
            <FaqList faqs={SITE_FAQS.slice(1, 6)} />
          </div>
        </div>
      </section>

      <CtaBand cta={cta} />
    </div>
  );
}

function LinkCard({ label, tag, path, body }: { label: string; tag: string; path: string; body: string }) {
  return (
    <div className="group rounded-xl border border-line bg-surface p-6 transition-colors hover:border-line-2">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold tracking-tight">{label}</h3>
        <span className="rounded-full border border-line-2 px-2 py-0.5 font-mono text-[11px] text-fg-2">{tag}</span>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-fg-2">{body}</p>
      <div className="mt-6 flex items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-[13px]">
        <Lock className="size-3.5 text-fg-3" />
        <span className="text-fg-3">yourdomain.com</span>
        <span className="-ml-2 truncate">{path}</span>
        <span className="ml-auto flex gap-1" aria-hidden>
          {[0, 1, 2, 3].map((d) => (
            <span key={d} className="size-1.5 rounded-full bg-fg-3 transition-colors group-hover:bg-fg" style={{ transitionDelay: `${d * 60}ms` }} />
          ))}
        </span>
      </div>
    </div>
  );
}
