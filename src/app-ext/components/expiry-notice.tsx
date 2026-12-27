"use client";

import { useEffect, useState } from "react";

const fmt = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

/** "Photos are deleted on ..." for admins (eventId) or guests (token). Renders nothing when expiry is off. */
export function ExpiryNotice({ eventId, token }: { eventId?: string; token?: string }) {
  const [date, setDate] = useState<string | null>(null);
  useEffect(() => {
    const url = eventId ? `/api/app/events/${eventId}/expiry` : `/api/app/share/${token}/expiry`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setDate(d?.expiresAt ?? null));
  }, [eventId, token]);
  if (!date) return null;
  return (
    <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
      {eventId
        ? `This event and its photos are deleted on ${fmt(date)}.`
        : `Photos are available until ${fmt(date)}. Download the ones you want to keep.`}
    </p>
  );
}
