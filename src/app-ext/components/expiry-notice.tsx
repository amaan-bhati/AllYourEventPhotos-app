"use client";

import { Clock3 } from "lucide-react";
import { useEffect, useState } from "react";

const fmt = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

/** "Photos are deleted on ..." for admins (eventId) or guests (token). Renders nothing when expiry is off. */
export function ExpiryNotice({ eventId, token }: { eventId?: string; token?: string }) {
  const [info, setInfo] = useState<{ date: string; days: number } | null>(null);
  useEffect(() => {
    const url = eventId ? `/api/app/events/${eventId}/expiry` : `/api/app/share/${token}/expiry`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.expiresAt) return;
        const days = Math.max(0, Math.ceil((new Date(d.expiresAt).getTime() - Date.now()) / 86_400_000));
        setInfo({ date: d.expiresAt, days });
      });
  }, [eventId, token]);
  if (!info) return null;
  const { date, days } = info;
  return (
    <div className="flex animate-fade items-center gap-3 rounded-lg border border-warn/25 bg-warn/[0.06] px-3.5 py-2.5 text-[13px]">
      <Clock3 className="size-4 shrink-0 text-warn" />
      <p className="text-fg-2">
        {eventId ? "This event and its photos are deleted on " : "Photos are available until "}
        <span className="font-medium text-fg">{fmt(date)}</span>
        {eventId ? "." : ". Download the ones you want to keep."}
      </p>
      <span className="ml-auto hidden shrink-0 font-mono text-xs text-warn sm:inline">{days}d left</span>
    </div>
  );
}
