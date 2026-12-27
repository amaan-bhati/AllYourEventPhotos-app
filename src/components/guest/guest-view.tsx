"use client";

import { Link2Off } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ExpiryNotice } from "@/app-ext/components/expiry-notice";
import { GuestFooter } from "@/app-ext/components/guest-footer";
import { ThemeToggle } from "../client-ui";
import { api, cx, Logo, Skeleton } from "../ui";
import { FindMe } from "./find-me";
import { Gallery } from "./gallery";
import { PinScreen } from "./pin-screen";
import type { Meta } from "./types";

const fmtDate = (d?: string | null) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : null;

export function GuestView({ token }: { token: string }) {
  const [meta, setMeta] = useState<Meta | null>(null);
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
  if (!meta) return <GuestSkeleton />;
  if (meta.locked) {
    const unlocked = () =>
      fetchMeta(null).then((m) => {
        setMeta(m);
        if (m.level === "full") setTab("all");
      });
    return <PinScreen token={token} name={meta.name} onUnlocked={unlocked} />;
  }

  const full = meta.level === "full";
  const date = fmtDate(meta.current?.eventDate);
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo className="size-4 shrink-0" />
            <span className="truncate text-sm font-medium">{meta.name}</span>
          </div>
          <div className="flex items-center gap-2">
            {full && <Tabs tab={tab} onTab={setTab} />}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-5 py-10">
        {full && tab === "all" && (
          <div className="animate-enter">
            <p className="font-mono text-xs uppercase tracking-wider text-fg-3">{date ?? "Event photos"}</p>
            <h1 className="mt-2 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{meta.name}</h1>
            {meta.current?.description && <p className="mt-3 max-w-2xl text-fg-2">{meta.current.description}</p>}
          </div>
        )}
        <ExpiryNotice token={token} />
        <div key={tab} className="animate-fade">
          {full && tab === "all" ? (
            <Gallery token={token} meta={meta} onOpenEvent={setEventId} />
          ) : (
            <FindMe token={token} eventName={meta.name} />
          )}
        </div>
      </main>
      <GuestFooter />
    </div>
  );
}

/** Segmented control with a sliding indicator. */
function Tabs({ tab, onTab }: { tab: "all" | "me"; onTab: (t: "all" | "me") => void }) {
  return (
    <div className="relative grid grid-cols-2 rounded-lg border border-line bg-surface p-0.5 text-[13px]">
      <span
        className={cx(
          "absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-muted shadow-sm transition-transform duration-300 ease-out",
          tab === "me" && "translate-x-full",
        )}
        aria-hidden
      />
      {(["all", "me"] as const).map((t) => (
        <button
          key={t}
          onClick={() => onTab(t)}
          className={cx(
            "relative z-10 h-7 rounded-md px-3 font-medium transition-colors",
            tab === t ? "text-fg" : "text-fg-3 hover:text-fg-2",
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
      <div className="h-14 border-b border-line" />
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10">
        <div>
          <Skeleton className="h-3 w-32" />
          <Skeleton className="mt-4 h-10 w-80 max-w-full" />
        </div>
        <div className="grid grid-cols-3 gap-1 sm:grid-cols-4 sm:gap-1.5 lg:grid-cols-6">
          {Array.from({ length: 18 }, (_, i) => (
            <Skeleton key={i} className="aspect-square rounded-md" style={{ animationDelay: `${(i % 6) * 80}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
