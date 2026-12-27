import Link from "next/link";
import { brand } from "../brand";

const steps = [
  { n: "1", title: "Create the event", body: "Add sub-events like Haldi, Sangeet and Reception. Set a 4 digit PIN." },
  { n: "2", title: "Upload once", body: "Drop in thousands of photos and videos. HEIC from iPhones works." },
  { n: "3", title: "Share one link", body: "Guests enter the PIN, take a selfie and download every photo they are in." },
];

export function Landing() {
  return (
    <div className="min-h-full bg-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <span className="font-semibold">{brand.name}</span>
        <nav className="flex items-center gap-4 text-sm">
          <a href={brand.coreRepo} className="text-neutral-600 hover:text-neutral-900">
            Self-host
          </a>
          <Link href="/login" className="text-neutral-600 hover:text-neutral-900">
            Sign in
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-5xl px-4 pb-16 pt-12 sm:pt-20">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">{brand.tagline}</h1>
        <p className="mt-5 max-w-xl text-lg text-neutral-600">
          No more 4,000-photo Drive folders. Upload your event once; each guest finds their own photos with a
          selfie.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup" className="rounded-lg bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-700">
            Create an event, free
          </Link>
          <a href={brand.coreRepo} className="rounded-lg border border-neutral-300 px-5 py-3 text-sm font-medium hover:bg-neutral-50">
            Run it on your own server
          </a>
        </div>
        <p className="mt-3 text-sm text-neutral-500">1 GB free per account. No sign up for guests.</p>
      </section>

      <section className="border-t border-neutral-100 bg-neutral-50">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-14 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n}>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-sm font-medium text-white">
                {s.n}
              </span>
              <h2 className="mt-3 font-medium">{s.title}</h2>
              <p className="mt-1 text-sm text-neutral-600">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-14 sm:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold">Two links, you choose who gets which</h2>
          <ul className="mt-4 space-y-3 text-sm text-neutral-700">
            <li>
              <strong>Find my photos.</strong> For most guests. They only ever see photos they appear in.
            </li>
            <li>
              <strong>Full gallery.</strong> For family and close friends. Browse everything, plus selfie search.
            </li>
            <li>Both need the PIN. Rotate links any time; old ones stop working.</li>
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Private by default</h2>
          <ul className="mt-4 space-y-3 text-sm text-neutral-700">
            <li>Selfies are matched in memory and never saved.</li>
            <li>Photo links are signed and expire after a few hours.</li>
            <li>Delete an event and every photo and face record goes with it.</li>
          </ul>
        </div>
      </section>

      <section className="border-t border-neutral-100">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Open source</h2>
            <p className="mt-1 max-w-xl text-sm text-neutral-600">
              This app is a fork of {brand.name} core (AGPL-3.0). Run the core on your own machine with one Docker
              command, no limits, or fork it and build your own version.
            </p>
          </div>
          <a href={brand.coreRepo} className="shrink-0 rounded-lg border border-neutral-300 px-5 py-3 text-sm font-medium hover:bg-neutral-50">
            View the core on GitHub
          </a>
        </div>
      </section>

      <footer className="border-t border-neutral-100 py-8 text-center text-xs text-neutral-500">
        {brand.name} · <a href={brand.appRepo} className="underline">Source</a>
      </footer>
    </div>
  );
}
