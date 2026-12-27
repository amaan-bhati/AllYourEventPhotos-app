"use client";

import { useEffect, useState } from "react";
import { Button } from "../ui";
import { downloadZip, type GuestPhoto } from "./types";

/** Grid with lightbox, select mode, and zip download of the selection. */
export function PhotoGrid({ photos, zipName }: { photos: GuestPhoto[]; zipName: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            setSelecting(!selecting);
            setSelected(new Set());
          }}
        >
          {selecting ? "Cancel" : "Select"}
        </Button>
        {selecting && (
          <>
            <Button variant="ghost" onClick={() => setSelected(new Set(photos.map((p) => p.id)))}>
              Select all {photos.length}
            </Button>
            <Button
              disabled={!selected.size}
              onClick={() => downloadZip(photos.filter((p) => selected.has(p.id)), zipName)}
            >
              Download {selected.size || ""} as zip
            </Button>
          </>
        )}
      </div>
      <ul className="grid grid-cols-3 gap-1 sm:grid-cols-4 sm:gap-2 lg:grid-cols-6">
        {photos.map((p, i) => (
          <li key={p.id} className="relative aspect-square overflow-hidden rounded-md bg-neutral-200">
            <button
              className="block h-full w-full"
              onClick={() => (selecting ? toggle(p.id) : setOpen(i))}
              aria-label={selecting ? "Select photo" : "Open photo"}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.urls.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
            {p.kind === "video" && (
              <span className="pointer-events-none absolute left-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white">
                Video
              </span>
            )}
            {selecting && (
              <span
                className={`pointer-events-none absolute right-1 top-1 h-6 w-6 rounded-full border-2 border-white ${selected.has(p.id) ? "bg-neutral-900" : "bg-black/20"}`}
              />
            )}
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox photos={photos} index={open} onIndex={setOpen} />}
    </div>
  );
}

function Lightbox({ photos, index, onIndex }: { photos: GuestPhoto[]; index: number; onIndex: (i: number | null) => void }) {
  const p = photos[index];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onIndex(null);
      if (e.key === "ArrowRight" && index < photos.length - 1) onIndex(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, photos.length, onIndex]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white">
      <div className="flex items-center justify-between px-4 py-3 text-sm">
        <span>
          {index + 1} / {photos.length}
          {p.kind === "video" && " · video, download to play"}
        </span>
        <div className="flex gap-2">
          <a href={p.urls.download} className="rounded-lg bg-white px-3 py-1.5 font-medium text-neutral-900">
            Download
          </a>
          <button onClick={() => onIndex(null)} className="rounded-lg px-3 py-1.5 hover:bg-white/10">
            Close
          </button>
        </div>
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.urls.preview} alt="" className="max-h-full max-w-full object-contain" />
        {index > 0 && (
          <button onClick={() => onIndex(index - 1)} className="absolute left-0 top-0 h-full w-1/4" aria-label="Previous" />
        )}
        {index < photos.length - 1 && (
          <button onClick={() => onIndex(index + 1)} className="absolute right-0 top-0 h-full w-1/4" aria-label="Next" />
        )}
      </div>
    </div>
  );
}
