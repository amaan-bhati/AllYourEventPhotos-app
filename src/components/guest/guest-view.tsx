"use client";

import { useCallback, useEffect, useState } from "react";
import { ExpiryNotice } from "@/app-ext/components/expiry-notice";
import { GuestFooter } from "@/app-ext/components/guest-footer";
import { api } from "../ui";
import { FindMe } from "./find-me";
import { Gallery } from "./gallery";
import { PinScreen } from "./pin-screen";
import type { Meta } from "./types";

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
      <main className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-xl font-semibold">Link not available</h1>
        <p className="mt-2 text-neutral-600">{error}</p>
      </main>
    );
  }
  if (!meta) return <p className="p-8 text-center text-sm text-neutral-500">Loading</p>;
  if (meta.locked) {
    const unlocked = () =>
      fetchMeta(null).then((m) => {
        setMeta(m);
        if (m.level === "full") setTab("all");
      });
    return <PinScreen token={token} name={meta.name} onUnlocked={unlocked} />;
  }

  const full = meta.level === "full";
  return (
    <div className="min-h-full bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <h1 className="text-xl font-semibold">{meta.name}</h1>
          {full && (
            <div className="mt-3 flex gap-1 text-sm">
              {(["all", "me"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`rounded-lg px-3 py-1.5 ${tab === t ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"}`}
                >
                  {t === "all" ? "All photos" : "Find my photos"}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <ExpiryNotice token={token} />
        {full && tab === "all" ? (
          <Gallery token={token} meta={meta} onOpenEvent={setEventId} />
        ) : (
          <FindMe token={token} eventName={meta.name} />
        )}
        <GuestFooter />
      </main>
    </div>
  );
}
