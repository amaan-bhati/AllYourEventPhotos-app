"use client";

import { ArrowUpRight, CalendarDays, Images } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FadeImg } from "./client-ui";
import { api, ErrorText, Logo, Skeleton, stagger, Status } from "./ui";

type Row = { id: string; name: string; eventDate: string | null; published: boolean; photoCount: number };

export const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "No date";

export function EventList() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [covers, setCovers] = useState<Record<string, string>>({});
  useEffect(() => {
    fetch("/api/app/covers")
      .then((r) => (r.ok ? r.json() : { covers: {} }))
      .then((d) => setCovers(d.covers));
  }, []);
  useEffect(() => {
    api<{ events: Row[] }>("/api/events").then(
      (d) => setRows(d.events),
      (e: Error) => setError(e.message),
    );
  }, []);

  if (error) return <ErrorText>{error}</ErrorText>;
  if (!rows) {
    return (
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <li key={i} className="overflow-hidden rounded-xl border border-line bg-surface">
            <Skeleton className="aspect-[16/9] rounded-none" style={{ animationDelay: `${i * 120}ms` }} />
            <div className="p-5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="mt-3 h-3 w-1/3" style={{ animationDelay: "120ms" }} />
              <Skeleton className="mt-9 h-3 w-1/4" style={{ animationDelay: "240ms" }} />
            </div>
          </li>
        ))}
      </ul>
    );
  }
  if (!rows.length) {
    return (
      <div className="flex animate-enter flex-col items-center rounded-xl border border-line bg-surface px-6 py-16 text-center">
        <div className="grid size-12 place-items-center rounded-xl border border-line bg-canvas">
          <Logo className="size-5 text-fg-2" />
        </div>
        <p className="mt-4 font-medium">No events yet</p>
        <p className="mt-1 max-w-xs text-sm text-fg-2">Create one above. You get a PIN and two share links right away.</p>
      </div>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((e, i) => (
        <li key={e.id} className="animate-enter" style={stagger(i, 50)}>
          <Link
            href={`/dashboard/events/${e.id}`}
            className="focus-ring group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-line-2 hover:shadow-[0_12px_40px_-16px_rgb(0_0_0/0.35)]"
          >
            <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-muted">
              {covers[e.id] ? (
                <>
                  <FadeImg src={covers[e.id]} className="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-2xl" />
                  <FadeImg
                    src={covers[e.id]}
                    className="relative size-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </>
              ) : (
                <div className="bg-grid grid size-full place-items-center">
                  <Logo className="size-6 text-fg-3" />
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="line-clamp-2 font-semibold tracking-tight">{e.name}</p>
                <ArrowUpRight className="size-4 shrink-0 text-fg-3 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-fg-3">
                <CalendarDays className="size-3" /> {fmtDate(e.eventDate)}
              </p>
              <div className="mt-auto flex items-center justify-between pt-6">
                <Status tone={e.published ? "ok" : "neutral"}>{e.published ? "Published" : "Draft"}</Status>
                <span className="flex items-center gap-1.5 font-mono text-xs text-fg-2">
                  <Images className="size-3.5" /> {e.photoCount.toLocaleString()}
                </span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
