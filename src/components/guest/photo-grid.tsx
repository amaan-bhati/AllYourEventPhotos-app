"use client";

import { Check, CheckSquare, ChevronLeft, ChevronRight, Download, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FadeImg } from "../client-ui";
import { Button, buttonClass, cx, stagger } from "../ui";
import { downloadZip, type GuestPhoto } from "./types";

/** Grid with lightbox, select mode and a floating action bar for zip downloads. */
export function PhotoGrid({
  photos,
  zipName,
  info,
  actions,
}: {
  photos: GuestPhoto[];
  zipName: string;
  info?: ReactNode;
  actions?: ReactNode;
}) {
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

  const stop = () => {
    setSelecting(false);
    setSelected(new Set());
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">{info}</div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => (selecting ? stop() : setSelecting(true))}>
            {selecting ? <X className="size-3.5" /> : <CheckSquare className="size-3.5" />}
            {selecting ? "Cancel" : "Select"}
          </Button>
          {actions}
        </div>
      </div>
      <ul className="grid grid-cols-3 gap-1 sm:grid-cols-4 sm:gap-1.5 lg:grid-cols-6">
        {photos.map((p, i) => {
          const on = selected.has(p.id);
          return (
            <li
              key={p.id}
              className="group relative aspect-square animate-pop overflow-hidden rounded-md bg-muted"
              style={stagger(i % 60, 15, 60)}
            >
              <button
                className={cx(
                  "focus-ring block size-full overflow-hidden transition-transform duration-200",
                  on && "scale-[0.9] rounded-md",
                )}
                onClick={() => (selecting ? toggle(p.id) : setOpen(i))}
                aria-label={selecting ? (on ? "Deselect photo" : "Select photo") : "Open photo"}
              >
                <FadeImg
                  src={p.urls.thumb}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
              </button>
              {p.kind === "video" && (
                <span className="pointer-events-none absolute left-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-black/55 text-white backdrop-blur">
                  <Play className="size-3 fill-white" />
                </span>
              )}
              {selecting && (
                <span
                  className={cx(
                    "pointer-events-none absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full border-2 transition-all duration-200",
                    on ? "scale-100 border-accent bg-accent text-white" : "border-white/90 bg-black/25",
                  )}
                >
                  {on && <Check className="size-3.5 animate-pop" strokeWidth={3} />}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {selecting && (
        <div className="fixed inset-x-0 bottom-5 z-40 flex animate-enter justify-center px-4">
          <div className="flex items-center gap-2 rounded-full border border-line-2 bg-surface/85 p-1.5 pl-4 shadow-[0_16px_50px_-12px_rgb(0_0_0/0.45)] backdrop-blur-xl">
            <span className="font-mono text-[13px] tabular-nums">
              {selected.size} <span className="text-fg-3">selected</span>
            </span>
            <Button variant="ghost" size="sm" className="rounded-full" onClick={() => setSelected(new Set(photos.map((p) => p.id)))}>
              All {photos.length}
            </Button>
            <Button
              size="sm"
              className="rounded-full"
              disabled={!selected.size}
              onClick={() => downloadZip(photos.filter((p) => selected.has(p.id)), zipName)}
            >
              <Download className="size-3.5" /> Download
            </Button>
          </div>
        </div>
      )}

      {open !== null && <Lightbox photos={photos} index={open} onIndex={setOpen} />}
    </div>
  );
}

function Lightbox({ photos, index, onIndex }: { photos: GuestPhoto[]; index: number; onIndex: (i: number | null) => void }) {
  const p = photos[index];
  const touchX = useRef<number | null>(null);
  const hasPrev = index > 0;
  const hasNext = index < photos.length - 1;
  const go = useCallback(
    (d: number) => {
      const n = index + d;
      if (n >= 0 && n < photos.length) onIndex(n);
    },
    [index, photos.length, onIndex],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onIndex(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [go, onIndex]);

  // Warm the cache for the neighbours so arrows feel instant.
  useEffect(() => {
    for (const n of [photos[index - 1], photos[index + 1]]) if (n) new Image().src = n.urls.preview;
  }, [index, photos]);

  const arrow =
    "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 active:scale-95 sm:grid";

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade flex-col bg-black/95 text-white backdrop-blur-sm"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <span className="font-mono text-xs tabular-nums text-white/60">
          {index + 1} <span className="text-white/30">/ {photos.length}</span>
          {p.kind === "video" && <span className="ml-3 text-white/60">video · download to play</span>}
        </span>
        <div className="flex items-center gap-1">
          <a href={p.urls.download} className={buttonClass("primary", "sm", "bg-white text-black hover:bg-white/85")}>
            <Download className="size-3.5" /> Download
          </a>
          <button
            onClick={() => onIndex(null)}
            aria-label="Close"
            className="grid size-8 place-items-center rounded-md text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-2 sm:px-20">
        <FadeImg key={p.id} src={p.urls.preview} className="max-h-full max-w-full select-none rounded-sm object-contain" />
        {hasPrev && (
          <button onClick={() => go(-1)} aria-label="Previous" className={cx(arrow, "left-4")}>
            <ChevronLeft className="size-5" />
          </button>
        )}
        {hasNext && (
          <button onClick={() => go(1)} aria-label="Next" className={cx(arrow, "right-4")}>
            <ChevronRight className="size-5" />
          </button>
        )}
      </div>
    </div>
  );
}
