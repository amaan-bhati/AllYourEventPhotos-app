"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "./ui";

type Row = { id: string; name: string; eventDate: string | null; published: boolean; photoCount: number };

export function EventList() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    api<{ events: Row[] }>("/api/events").then((d) => setRows(d.events));
  }, []);
  if (!rows) return <p className="text-sm text-neutral-500">Loading events</p>;
  if (!rows.length) return <p className="text-sm text-neutral-500">No events yet. Create one above.</p>;
  return (
    <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
      {rows.map((e) => (
        <li key={e.id}>
          <Link href={`/dashboard/events/${e.id}`} className="flex items-center justify-between px-5 py-4 hover:bg-neutral-50">
            <div>
              <p className="font-medium">{e.name}</p>
              <p className="text-sm text-neutral-500">
                {e.eventDate ?? "No date"} · {e.photoCount} files
              </p>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${e.published ? "bg-green-100 text-green-800" : "bg-neutral-100 text-neutral-600"}`}
            >
              {e.published ? "Published" : "Draft"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
