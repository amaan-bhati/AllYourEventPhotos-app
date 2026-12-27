"use client";

import { AlertTriangle, ChevronRight, ExternalLink, Play, RefreshCw, ScanFace, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ExpiryNotice } from "@/app-ext/components/expiry-notice";
import { ShowcaseEditor } from "@/app-ext/components/showcase-editor";
import { LinkExtras } from "@/app-ext/components/share-extras";
import { CopyButton, FadeImg } from "./client-ui";
import { CreateEventForm } from "./create-event-form";
import { fmtDate } from "./event-list";
import { Uploader } from "./uploader";
import {
  api,
  Badge,
  Button,
  buttonClass,
  Card,
  cx,
  ErrorText,
  Input,
  SectionTitle,
  Skeleton,
  Spinner,
  stagger,
  Status,
} from "./ui";

type Detail = {
  event: {
    id: string;
    parentId: string | null;
    name: string;
    eventDate: string | null;
    published: boolean;
    hasOwnPin: boolean;
    links: { match: string; full: string };
  };
  breadcrumb: { id: string; name: string }[];
  children: { id: string; name: string; eventDate: string | null }[];
  counts: Record<string, number>;
};

type Photo = {
  id: string;
  kind: "image" | "video";
  name: string;
  status: string;
  faceCount: number;
  urls: { thumb: string; download: string };
};

const fetchAll = (id: string) =>
  Promise.all([api<Detail>(`/api/events/${id}`), api<{ photos: Photo[] }>(`/api/events/${id}/photos`)]);

export function EventManager({ id }: { id: string }) {
  const router = useRouter();
  const [d, setD] = useState<Detail | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState("");

  const apply = useCallback((r: [Detail, { photos: Photo[] }]) => {
    setD(r[0]);
    setPhotos(r[1].photos);
  }, []);
  const fail = useCallback((e: Error) => setError(e.message), []);
  const load = useCallback(() => fetchAll(id).then(apply, fail), [id, apply, fail]);

  useEffect(() => {
    fetchAll(id).then(apply, fail);
  }, [id, apply, fail]);

  // Refresh while the worker is still processing uploads.
  const busy = (d?.counts.pending ?? 0) + (d?.counts.processing ?? 0);
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [busy, load]);

  if (error) {
    return (
      <div className="mx-auto max-w-md animate-enter py-20 text-center">
        <p className="font-medium">Could not load this event</p>
        <div className="mt-2 flex justify-center">
          <ErrorText>{error}</ErrorText>
        </div>
        <Link href="/dashboard" className={buttonClass("secondary", "md", "mt-6")}>
          Back to events
        </Link>
      </div>
    );
  }
  if (!d) return <EventSkeleton />;
  const isRoot = !d.event.parentId;
  const total = Object.values(d.counts).reduce((a, b) => a + b, 0);

  async function patch(body: object) {
    await api(`/api/events/${id}`, { method: "PATCH", body: JSON.stringify(body) });
    await load();
  }

  return (
    <div className="space-y-8">
      <nav className="flex animate-fade flex-wrap items-center gap-1 text-[13px] text-fg-3">
        <Link href="/dashboard" className="transition-colors hover:text-fg">
          Events
        </Link>
        {d.breadcrumb.map((b, i) => (
          <span key={b.id} className="flex items-center gap-1">
            <ChevronRight className="size-3.5" />
            {i === d.breadcrumb.length - 1 ? (
              <span className="text-fg-2">{b.name}</span>
            ) : (
              <Link href={`/dashboard/events/${b.id}`} className="transition-colors hover:text-fg">
                {b.name}
              </Link>
            )}
          </span>
        ))}
      </nav>

      <header className="flex animate-enter flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold tracking-tight">{d.event.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            {isRoot && (
              <Status tone={d.event.published ? "ok" : "neutral"}>{d.event.published ? "Published" : "Draft"}</Status>
            )}
            {busy > 0 && (
              <Status tone="accent" live>
                Indexing {busy}
              </Status>
            )}
            {!!d.counts.failed && <Status tone="bad">{d.counts.failed} failed</Status>}
            <span className="font-mono text-xs text-fg-3">{fmtDate(d.event.eventDate)}</span>
            <span className="font-mono text-xs text-fg-3">{total.toLocaleString()} files</span>
          </div>
        </div>
        <div className="flex gap-2">
          <a href={d.event.links.full} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>
            Guest view <ExternalLink className="size-3.5" />
          </a>
          {isRoot && (
            <Button
              variant={d.event.published ? "secondary" : "primary"}
              onClick={() => patch({ published: !d.event.published })}
            >
              {d.event.published ? "Unpublish" : "Publish"}
            </Button>
          )}
        </div>
      </header>

      {isRoot && <ExpiryNotice eventId={id} />}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <div className="animate-enter [animation-delay:40ms]">
            <ShowcaseEditor eventId={id} name={d.event.name} previewUrl={d.event.links.match} />
          </div>
          <div className="animate-enter [animation-delay:60ms]">
            <Uploader eventId={id} onUploaded={load} />
          </div>
          <div className="animate-enter [animation-delay:120ms]">
            <PhotoGrid photos={photos} onDeleted={load} />
          </div>
        </div>

        <aside className="space-y-6">
          <div className="animate-enter [animation-delay:90ms]">
            <ShareCard d={d} onPatch={patch} onRotate={load} />
          </div>
          <Card className="animate-enter [animation-delay:150ms]">
            <SectionTitle action={<Badge>{d.children.length}</Badge>} sub="Haldi, Sangeet, Reception. Each gets its own links.">
              Sub-events
            </SectionTitle>
            {d.children.length > 0 && (
              <ul className="-mx-2 mb-4">
                {d.children.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/dashboard/events/${c.id}`}
                      className="group flex items-center justify-between rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted"
                    >
                      <span className="truncate font-medium">{c.name}</span>
                      <ChevronRight className="size-4 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-fg" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <CreateEventForm parentId={id} onCreated={load} />
          </Card>
          <Card className="animate-enter border-bad/20 [animation-delay:210ms]">
            <SectionTitle sub="Removes every sub-event, photo and face record. This cannot be undone.">
              {isRoot ? "Delete event" : "Delete sub-event"}
            </SectionTitle>
            <TwoStepButton
              label="Delete"
              confirmLabel="Click again to delete"
              onConfirm={async () => {
                await api(`/api/events/${id}`, { method: "DELETE" });
                router.push(d.event.parentId ? `/dashboard/events/${d.event.parentId}` : "/dashboard");
              }}
            />
          </Card>
        </aside>
      </div>
    </div>
  );
}

function ShareCard({ d, onPatch, onRotate }: { d: Detail; onPatch: (b: object) => Promise<void>; onRotate: () => void }) {
  const [pinError, setPinError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const isRoot = !d.event.parentId;
  const live = d.event.published || !isRoot;
  return (
    <Card className="p-0">
      <div className="px-5 pt-5">
        <SectionTitle
          sub={live ? "Both ask for the PIN and include every sub-event below this one." : "Draft. Links show nothing until you publish."}
          action={!live ? <Status tone="warn">Not live</Status> : undefined}
        >
          Share
        </SectionTitle>
      </div>
      <LinkBlock label="Find my photos" tag="selfie only" url={d.event.links.match} eventName={d.event.name} />
      <LinkBlock label="Full gallery" tag="gallery + selfie" url={d.event.links.full} eventName={d.event.name} />

      <div className="border-t border-line px-5 py-4">
        <form
          key={d.event.id + String(d.event.hasOwnPin)}
          className="flex items-end gap-2"
          action={async (f) => {
            setPinError("");
            setSaving(true);
            try {
              await onPatch({ pin: String(f.get("pin")) });
              setSaved(true);
              setTimeout(() => setSaved(false), 1600);
            } catch (e) {
              setPinError((e as Error).message);
            } finally {
              setSaving(false);
            }
          }}
        >
          <div className="flex-1">
            <Input
              label={isRoot ? "Guest PIN" : d.event.hasOwnPin ? "Own PIN" : "Own PIN (now uses parent's)"}
              name="pin"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              required
              placeholder="New PIN"
              className="font-mono tracking-[0.3em] placeholder:tracking-normal"
            />
          </div>
          <Button variant="secondary" className="h-10" loading={saving}>
            {saved ? "Saved" : "Save"}
          </Button>
        </form>
        {!isRoot && d.event.hasOwnPin && (
          <button
            type="button"
            onClick={() => onPatch({ clearPin: true })}
            className="mt-2 text-xs text-fg-3 underline-offset-2 hover:text-fg hover:underline"
          >
            Use the parent PIN instead
          </button>
        )}
        <div className="mt-2">
          <ErrorText>{pinError}</ErrorText>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-4">
        <p className="text-xs leading-relaxed text-fg-3">Link leaked? Replace both. Old links stop working.</p>
        <TwoStepButton
          size="sm"
          icon={<RefreshCw className="size-3.5" />}
          label="New links"
          confirmLabel="Confirm"
          onConfirm={async () => {
            await api(`/api/events/${d.event.id}/rotate-links`, { method: "POST" });
            onRotate();
          }}
        />
      </div>
    </Card>
  );
}

function LinkBlock({ label, tag, url, eventName }: { label: string; tag: string; url: string; eventName: string }) {
  return (
    <div className="border-t border-line px-5 py-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[13px] font-medium">{label}</p>
        <Badge>{tag}</Badge>
      </div>
      <div className="flex h-10 items-center rounded-lg border border-line bg-canvas pl-3 pr-1">
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg-2">{url.replace(/^https?:\/\//, "")}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${label}`}
          className="focus-ring grid size-8 place-items-center rounded-md text-fg-2 transition-colors hover:bg-muted hover:text-fg"
        >
          <ExternalLink className="size-3.5" />
        </a>
        <CopyButton value={url} />
      </div>
      <div className="mt-3">
        <LinkExtras title={label} eventName={eventName} url={url} />
      </div>
    </div>
  );
}

const STATUS_LABEL: Record<string, string> = {
  uploading: "Uploading",
  pending: "Queued",
  processing: "Finding faces",
  failed: "Failed",
};

function PhotoGrid({ photos, onDeleted }: { photos: Photo[]; onDeleted: () => void }) {
  return (
    <Card>
      <SectionTitle action={<Badge>{photos.length.toLocaleString()}</Badge>}>Files</SectionTitle>
      {!photos.length ? (
        <p className="rounded-lg border border-dashed border-line py-10 text-center text-sm text-fg-3">
          Nothing here yet. Uploaded photos show up as they are indexed.
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 xl:grid-cols-5">
          {photos.map((p, i) => {
            const ready = p.status === "ready";
            const failed = p.status === "failed";
            return (
              <li
                key={p.id}
                className="group relative aspect-square animate-pop overflow-hidden rounded-lg bg-muted"
                style={stagger(i, 18, 40)}
              >
                {ready ? (
                  <FadeImg
                    src={p.urls.thumb}
                    alt={p.name}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div
                    className={cx(
                      "absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-2 text-center",
                      failed ? "bg-bad/10" : "skeleton",
                    )}
                  >
                    {failed ? <AlertTriangle className="size-4 text-bad" /> : <Spinner className="size-4 text-fg-2" />}
                    <span className={cx("font-mono text-[10px]", failed ? "text-bad" : "text-fg-2")}>
                      {STATUS_LABEL[p.status] ?? p.status}
                    </span>
                    <span className="w-full truncate text-[10px] text-fg-3">{p.name}</span>
                  </div>
                )}
                {ready && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent p-1.5 pt-6 text-white">
                    <span className="flex items-center gap-1 font-mono text-[10px]">
                      <ScanFace className="size-3" /> {p.faceCount}
                    </span>
                    {p.kind === "video" && <Play className="size-3 fill-white" />}
                  </div>
                )}
                <div className="absolute right-1 top-1 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:has-[[data-armed]]:opacity-100">
                  <TileDelete
                    onConfirm={async () => {
                      await api(`/api/photos/${p.id}`, { method: "DELETE" });
                      onDeleted();
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function useArmed() {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return [armed, setArmed] as const;
}

function TileDelete({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const [armed, setArmed] = useArmed();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      data-armed={armed || undefined}
      aria-label={armed ? "Confirm delete" : "Delete file"}
      disabled={busy}
      onClick={async () => {
        if (!armed) return setArmed(true);
        setBusy(true);
        await onConfirm().finally(() => setBusy(false));
      }}
      className={cx(
        "flex h-7 items-center gap-1 overflow-hidden rounded-md px-1.5 text-white backdrop-blur-md transition-all duration-200",
        armed ? "bg-bad" : "bg-black/50 hover:bg-black/70",
      )}
    >
      {busy ? <Spinner className="size-3.5" /> : <Trash2 className="size-3.5" />}
      {armed && <span className="animate-fade pr-0.5 text-[11px] font-medium">Delete</span>}
    </button>
  );
}

/** Destructive action without a browser dialog: first click arms, second click runs. */
function TwoStepButton({
  label,
  confirmLabel,
  onConfirm,
  icon,
  size = "md",
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  icon?: React.ReactNode;
  size?: "sm" | "md";
}) {
  const [armed, setArmed] = useArmed();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="danger"
      size={size}
      loading={busy}
      className={cx(armed && "border-bad bg-bad text-white hover:bg-bad/90")}
      onClick={async () => {
        if (!armed) return setArmed(true);
        setBusy(true);
        await onConfirm().finally(() => setBusy(false));
        setArmed(false);
      }}
    >
      {!busy && icon}
      {armed ? confirmLabel : label}
    </Button>
  );
}

export function EventSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-4 w-40" />
      <div>
        <Skeleton className="h-8 w-72" />
        <Skeleton className="mt-4 h-3 w-56" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <div className="h-48 rounded-xl border border-line bg-surface p-5">
            <Skeleton className="h-full w-full rounded-lg" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-surface p-5 sm:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }, (_, i) => (
              <Skeleton key={i} className="aspect-square rounded-lg" style={{ animationDelay: `${i * 60}ms` }} />
            ))}
          </div>
        </div>
        <div className="h-96 rounded-xl border border-line bg-surface p-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-6 h-10 w-full" />
          <Skeleton className="mt-6 h-10 w-full" />
        </div>
      </div>
    </div>
  );
}
