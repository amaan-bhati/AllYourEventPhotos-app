"use client";

import { useEffect, useState } from "react";
import { api, Button } from "../ui";
import { PhotoGrid } from "./photo-grid";
import type { GuestPhoto, Meta } from "./types";

type Page = { photos: GuestPhoto[]; nextOffset: number | null };

/** Full links: folders (sub-events) plus the photos of the current one. */
export function Gallery({ token, meta, onOpenEvent }: { token: string; meta: Meta; onOpenEvent: (id: string) => void }) {
  const eventId = meta.current!.id;
  const [state, setState] = useState<{ eventId: string; photos: GuestPhoto[]; next: number | null } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    api<Page>(`/api/share/${token}/photos?e=${eventId}`).then((d) =>
      setState({ eventId, photos: d.photos, next: d.nextOffset }),
    );
  }, [token, eventId]);

  async function more() {
    if (!state?.next) return;
    setLoadingMore(true);
    const d = await api<Page>(`/api/share/${token}/photos?e=${eventId}&offset=${state.next}`);
    setState({ eventId, photos: [...state.photos, ...d.photos], next: d.nextOffset });
    setLoadingMore(false);
  }

  const photos = state?.eventId === eventId ? state.photos : null;

  return (
    <div className="space-y-5">
      {meta.breadcrumb && meta.breadcrumb.length > 1 && (
        <nav className="text-sm text-neutral-500">
          {meta.breadcrumb.map((b, i) => (
            <span key={b.id}>
              {i > 0 && " / "}
              <button className="hover:underline" onClick={() => onOpenEvent(b.id)}>
                {b.name}
              </button>
            </span>
          ))}
        </nav>
      )}
      {!!meta.children?.length && (
        <ul className="flex flex-wrap gap-2">
          {meta.children.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => onOpenEvent(c.id)}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium hover:bg-neutral-100"
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {photos === null ? (
        <p className="text-sm text-neutral-500">Loading photos</p>
      ) : photos.length === 0 ? (
        <p className="text-sm text-neutral-500">
          {meta.children?.length ? "Open a folder above to see its photos." : "No photos here yet."}
        </p>
      ) : (
        <>
          <div className="flex justify-end">
            <a href={`/api/share/${token}/zip?e=${eventId}`} className="text-sm font-medium underline">
              Download all in {meta.current!.name}
            </a>
          </div>
          <PhotoGrid photos={photos} zipName={meta.current!.name} />
          {state?.next && (
            <div className="text-center">
              <Button variant="secondary" disabled={loadingMore} onClick={more}>
                {loadingMore ? "Loading" : "Load more"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
