"use client";

import { Link2Off } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ExpiryNotice } from "@/app-ext/components/expiry-notice";
import { GuestFooter } from "@/app-ext/components/guest-footer";
import { fetchShowcase, ShowcaseHero } from "@/app-ext/components/showcase-hero";
import type { Showcase } from "@/app-ext/showcase";
import { ThemeToggle } from "../client-ui";
import { api, cx, Logo, Skeleton } from "../ui";
import { FindMe } from "./find-me";
import { Gallery } from "./gallery";
import { PinScreen } from "./pin-screen";
import type { Meta } from "./types";

export function GuestView({ token }: { token: string }) {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [show, setShow] = useState<{ key: string; data: Showcase | null } | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"all" | "me">("me");
  const [eventId, setEventId] = useState<string | null>(null);

  const fetchMeta = useCallback(
    (e: string | null) => api<Meta>(`/api/share/${token}${e ? `?e=${e}` : ""}`),
    [token],
  );

  useEffect(() => {
    fetchMeta(eventId).then(
      (m) => {
        setMeta(m);
        if (m.level === "full" && !m.locked && eventId === null) setTab("all");
      },
      (e: Error) => setError(e.message),
    );
  }, [fetchMeta, eventId]);

  // Cover and headline follow the open folder; a sub-event without its own borrows its parent's.
  useEffect(() => {
    const key = eventId ?? "";
    fetchShowcase(token, eventId).then(
      (data) => setShow((prev) => (data || !prev ? { key, data } : prev)),
      () => setShow((prev) => prev ?? { key, data: null }),
    );
  }, [token, eventId]);

  if (error) {
    return (
      <main className="flex flex-1 items-center justify-center px-5 py-24">
        <div className="max-w-sm animate-enter text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl border border-line bg-surface">
            <Link2Off className="size-5 text-fg-2" />
          </div>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">Link not available</h1>
          <p className="mt-2 text-sm text-fg-2">{error}</p>
          <p className="mt-1 text-sm text-fg-3">Ask the host for a fresh link.</p>
        </div>
      </main>
    );
  }
  if (!meta || !show) return <GuestSkeleton />;
  if (meta.locked) {
    const unlocked = () =>
      fetchMeta(null).then((m) => {
        setMeta(m);
        if (m.level === "full") setTab("all");
        window.scrollTo({ top: 0 });
      });
    return <PinScreen token={token} name={meta.name} show={show.data} onUnlocked={unlocked} />;
  }
  return <Unlocked token={token} meta={meta} show={show.data} tab={tab} onTab={setTab} onOpenEvent={setEventId} />;
}

function Unlocked({
  token,
  meta,
  show,
  tab,
  onTab,
  onOpenEvent,
}: {
  token: string;
  meta: Meta;
  show: Showcase | null;
  tab: "all" | "me";
  onTab: (t: "all" | "me") => void;
  onOpenEvent: (id: string) => void;
}) {
  const hero = useRef<HTMLDivElement>(null);
  const [solid, setSolid] = useState(false);
  const onImage = !!show?.cover;
  const full = meta.level === "full";

  useEffect(() => {
    // The header only sits clear on the desktop banner. Phones show the cover on a plain page.
    const check = () =>
      setSolid(
        !window.matchMedia("(min-width: 1024px)").matches ||
          !hero.current ||
          hero.current.getBoundingClientRect().bottom < 64,
      );
    const frame = requestAnimationFrame(check);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const glass = onImage && !solid;
  const switchTab = (t: "all" | "me") => {
    onTab(t);
    const top = (hero.current?.offsetHeight ?? 0) - 56;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header
        className={cx(
          "fixed inset-x-0 top-0 z-30 pt-[env(safe-area-inset-top)] transition-[background-color,border-color,color] duration-300",
          glass ? "border-b border-transparent text-white" : "border-b border-line bg-canvas/80 backdrop-blur-xl",
        )}
      >
        {glass && <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/50 to-transparent" aria-hidden />}
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo className="size-4 shrink-0" />
            <span className={cx("truncate text-sm font-medium transition-opacity duration-300", glass && "opacity-0")}>
              {show?.headline || meta.name}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {full && <Tabs tab={tab} onTab={switchTab} glass={glass} />}
            <ThemeToggle className={cx(glass && "text-white/80 hover:bg-white/10 hover:text-white")} />
          </div>
        </div>
      </header>

      <div ref={hero}>
        {onImage && <div className="h-[calc(3.5rem+env(safe-area-inset-top))] lg:hidden" />}
        <ShowcaseHero key={show?.headline} show={show} name={meta.name} />
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-2 py-8 sm:px-5 sm:py-12">
        <div className="px-3 sm:px-0">
          <ExpiryNotice token={token} />
        </div>
        <div key={tab} className="animate-fade">
          {full && tab === "all" ? (
            <Gallery token={token} meta={meta} onOpenEvent={onOpenEvent} />
          ) : (
            <div className="px-3 sm:px-0">
              <FindMe token={token} eventName={show?.headline || meta.name} />
            </div>
          )}
        </div>
      </main>
      <GuestFooter />
    </div>
  );
}

/** Segmented control with a sliding indicator. Glass variant sits on the cover photo. */
function Tabs({ tab, onTab, glass }: { tab: "all" | "me"; onTab: (t: "all" | "me") => void; glass: boolean }) {
  return (
    <div
      className={cx(
        "relative grid grid-cols-2 rounded-full border p-0.5 text-[13px] transition-colors duration-300",
        glass ? "border-white/20 bg-white/10 backdrop-blur-md" : "border-line bg-surface",
      )}
    >
      <span
        className={cx(
          "absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full shadow-sm transition-[transform,background-color] duration-300 ease-out",
          glass ? "bg-white" : "bg-fg",
          tab === "me" && "translate-x-full",
        )}
        aria-hidden
      />
      {(["all", "me"] as const).map((t) => (
        <button
          key={t}
          onClick={() => onTab(t)}
          className={cx(
            "relative z-10 h-8 rounded-full px-3.5 font-medium transition-colors duration-300",
            tab === t ? (glass ? "text-black" : "text-canvas") : glass ? "text-white/80" : "text-fg-2 hover:text-fg",
          )}
        >
          {t === "all" ? "All photos" : "Find me"}
        </button>
      ))}
    </div>
  );
}

function GuestSkeleton() {
  return (
    <div className="flex-1">
      <Skeleton className="h-[64svh] w-full rounded-none" />
      <div className="mx-auto max-w-6xl space-y-6 px-2 py-8 sm:px-5">
        <div className="flex gap-1.5 sm:gap-2.5">
          {[0, 1, 2].map((c) => (
            <div key={c} className="flex flex-1 flex-col gap-1.5 sm:gap-2.5">
              {[1.3, 0.8, 1.1].map((r, i) => (
                <Skeleton key={i} className="w-full rounded-xl" style={{ aspectRatio: `1 / ${r}`, animationDelay: `${(c + i) * 90}ms` }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
