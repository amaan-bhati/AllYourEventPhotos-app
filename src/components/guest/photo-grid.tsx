"use client";

import { Check, CheckSquare, ChevronLeft, ChevronRight, Download, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FadeImg } from "../client-ui";
import { Button, buttonClass, cx } from "../ui";
import { Masonry, ratioOf } from "./masonry";
import { downloadZip, type GuestPhoto } from "./types";

/** Pinterest-style grid with lightbox, select mode and a floating action bar for zip downloads. */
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
      <div className="mb-3 flex items-center justify-between gap-3 px-1 sm:px-0">
        <div className="min-w-0">{info}</div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => (selecting ? stop() : setSelecting(true))}>
            {selecting ? <X className="size-3.5" /> : <CheckSquare className="size-3.5" />}
            {selecting ? "Cancel" : "Select"}
          </Button>
          {actions}
        </div>
      </div>

      <Masonry
        items={photos}
        render={(p, i) => {
          const on = selected.has(p.id);
          return (
            <div
              key={p.id}
              className="group relative animate-pop overflow-hidden rounded-xl bg-muted sm:rounded-2xl"
              style={{ aspectRatio: `1 / ${ratioOf(p)}`, animationDelay: `${Math.min(i % 60, 24) * 25}ms` }}
            >
              <button
                className={cx(
                  "focus-ring block size-full overflow-hidden transition-transform duration-200",
                  on && "scale-[0.92] rounded-xl",
                )}
                onClick={() => (selecting ? toggle(p.id) : setOpen(i))}
                aria-label={selecting ? (on ? "Deselect photo" : "Select photo") : "Open photo"}
              >
                <FadeImg
                  src={p.urls.thumb}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </button>
              {p.kind === "video" && (
                <span className="pointer-events-none absolute left-2 top-2 grid size-7 place-items-center rounded-full bg-black/55 text-white backdrop-blur">
                  <Play className="size-3 fill-white" />
                </span>
              )}
              {selecting && (
                <span
                  className={cx(
                    "pointer-events-none absolute right-2 top-2 grid size-7 place-items-center rounded-full border-2 transition-all duration-200",
                    on ? "scale-100 border-accent bg-accent text-white" : "border-white/90 bg-black/25",
                  )}
                >
                  {on && <Check className="size-4 animate-pop" strokeWidth={3} />}
                </span>
              )}
            </div>
          );
        }}
      />

      {selecting && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex animate-enter justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-1.5 rounded-full border border-line-2 bg-surface/85 p-1.5 pl-4 shadow-[0_16px_50px_-12px_rgb(0_0_0/0.45)] backdrop-blur-xl">
            <span className="font-mono text-[13px] tabular-nums">
              {selected.size} <span className="text-fg-3">selected</span>
            </span>
            <Button variant="ghost" size="sm" className="rounded-full" onClick={() => setSelected(new Set(photos.map((p) => p.id)))}>
              All {photos.length}
            </Button>
            <Button
              size="sm"
              className="h-9 rounded-full px-4"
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

type LightboxPhoto = { id: string; kind: "image" | "video"; urls: { preview: string; download?: string } };

/** Full-screen viewer. Swipe sideways to browse, swipe down or Esc to close. */
export function Lightbox({
  photos,
  index,
  onIndex,
}: {
  photos: LightboxPhoto[];
  index: number;
  onIndex: (i: number | null) => void;
}) {
  const p = photos[index];
  const start = useRef<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState(0);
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

  // Warm the cache for the neighbours so swipes feel instant.
  useEffect(() => {
    for (const n of [photos[index - 1], photos[index + 1]]) if (n) new Image().src = n.urls.preview;
  }, [index, photos]);

  const arrow =
    "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 active:scale-95 sm:grid";

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade touch-none flex-col text-white"
      style={{ backgroundColor: `rgb(0 0 0 / ${Math.max(0.5, 0.96 - drag / 600)})` }}
      onTouchStart={(e) => (start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchMove={(e) => {
        if (!start.current) return;
        const dy = e.touches[0].clientY - start.current.y;
        const dx = e.touches[0].clientX - start.current.x;
        if (dy > 0 && Math.abs(dy) > Math.abs(dx)) setDrag(dy);
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.x;
        const dy = e.changedTouches[0].clientY - start.current.y;
        start.current = null;
        setDrag(0);
        if (dy > 120 && dy > Math.abs(dx)) return onIndex(null);
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <span className="font-mono text-xs tabular-nums text-white/60">
          {index + 1} <span className="text-white/30">/ {photos.length}</span>
          {p.kind === "video" && <span className="ml-3 text-white/60">video · download to play</span>}
        </span>
        <div className="flex items-center gap-1">
          {p.urls.download && (
            <a href={p.urls.download} className={buttonClass("primary", "sm", "hidden bg-white text-black hover:bg-white/85 sm:inline-flex")}>
              <Download className="size-3.5" /> Download
            </a>
          )}
          <button
            onClick={() => onIndex(null)}
            aria-label="Close"
            className="grid size-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="size-5" />
          </button>
        </div>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center p-2 transition-transform duration-75 sm:px-20"
        style={{ transform: drag ? `translateY(${drag}px) scale(${1 - drag / 2000})` : undefined }}
      >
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

      {p.urls.download && (
        <div className="px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] sm:hidden">
          <a href={p.urls.download} className={buttonClass("primary", "lg", "w-full bg-white text-black hover:bg-white/85")}>
            <Download className="size-4" /> Save photo
          </a>
        </div>
      )}
    </div>
  );
}
