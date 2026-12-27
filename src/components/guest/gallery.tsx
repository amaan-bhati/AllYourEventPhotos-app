"use client";

import { ChevronRight, Download, Folder } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, buttonClass, cx, Skeleton, Spinner } from "../ui";
import { PhotoGrid } from "./photo-grid";
import type { GuestPhoto, Meta } from "./types";

type Page = { photos: GuestPhoto[]; nextOffset: number | null };

/** Full links: folders (sub-events) plus the photos of the current one. Loads more as you scroll. */
export function Gallery({ token, meta, onOpenEvent }: { token: string; meta: Meta; onOpenEvent: (id: string) => void }) {
  const eventId = meta.current!.id;
  const [state, setState] = useState<{ eventId: string; photos: GuestPhoto[]; next: number | null } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<Page>(`/api/share/${token}/photos?e=${eventId}`).then((d) =>
      setState({ eventId, photos: d.photos, next: d.nextOffset }),
    );
  }, [token, eventId]);

  const more = useCallback(async () => {
    if (!state?.next || loadingMore) return;
    setLoadingMore(true);
    const d = await api<Page>(`/api/share/${token}/photos?e=${eventId}&offset=${state.next}`);
    setState({ eventId, photos: [...state.photos, ...d.photos], next: d.nextOffset });
    setLoadingMore(false);
  }, [state, loadingMore, token, eventId]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && more(), { rootMargin: "800px" });
    io.observe(el);
    return () => io.disconnect();
  }, [more]);

  const photos = state?.eventId === eventId ? state.photos : null;

  return (
    <div className="space-y-6">
      {meta.breadcrumb && meta.breadcrumb.length > 1 && (
        <nav className="flex flex-wrap items-center gap-1 px-3 text-[13px] text-fg-3 sm:px-0">
          {meta.breadcrumb.map((b, i) => (
            <span key={b.id} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="size-3.5" />}
              <button
                className={cx("transition-colors hover:text-fg", i === meta.breadcrumb!.length - 1 && "text-fg-2")}
                onClick={() => onOpenEvent(b.id)}
              >
                {b.name}
              </button>
            </span>
          ))}
        </nav>
      )}

      {!!meta.children?.length && (
        <ul className="flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:px-0">
          {meta.children.map((c, i) => (
            <li key={c.id} className="animate-enter" style={{ animationDelay: `${i * 40}ms` }}>
              <button
                onClick={() => onOpenEvent(c.id)}
                className="focus-ring group flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-line-2 bg-surface pl-3 pr-4 text-sm font-medium transition-all hover:border-fg-3 active:scale-[0.97]"
              >
                <Folder className="size-4 text-fg-3 transition-colors group-hover:text-fg" />
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {photos === null ? (
        <div className="flex gap-1.5 sm:gap-2.5">
          {[0, 1, 2, 3].map((c) => (
            <div key={c} className={cx("flex flex-1 flex-col gap-1.5 sm:gap-2.5", c > 1 && "hidden sm:flex")}>
              {[1.25, 0.75, 1.1, 0.9].map((r, i) => (
                <Skeleton key={i} className="w-full rounded-xl" style={{ aspectRatio: `1 / ${r}`, animationDelay: `${(c + i) * 90}ms` }} />
              ))}
            </div>
          ))}
        </div>
      ) : photos.length === 0 ? (
        <p className="mx-3 rounded-xl border border-dashed border-line py-16 text-center text-sm text-fg-3 sm:mx-0">
          {meta.children?.length ? "Open a folder above to see its photos." : "No photos here yet. Check back soon."}
        </p>
      ) : (
        <div>
          <PhotoGrid
            photos={photos}
            zipName={meta.current!.name}
            info={
              <p className="truncate font-mono text-xs text-fg-3">
                {photos.length}
                {state?.next ? "+" : ""} files
              </p>
            }
            actions={
              <a href={`/api/share/${token}/zip?e=${eventId}`} className={buttonClass("secondary", "sm")}>
                <Download className="size-3.5" /> Download all
              </a>
            }
          />
          <div ref={sentinel} className="flex h-16 items-center justify-center">
            {loadingMore && <Spinner className="size-4 text-fg-3" />}
          </div>
        </div>
      )}
    </div>
  );
}
