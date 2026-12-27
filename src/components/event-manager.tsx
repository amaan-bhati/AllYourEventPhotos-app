"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ExpiryNotice } from "@/app-ext/components/expiry-notice";
import { ShareExtras } from "@/app-ext/components/share-extras";
import { CreateEventForm } from "./create-event-form";
import { Uploader } from "./uploader";
import { api, Button, Card, ErrorText, Input } from "./ui";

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

  if (error) return <ErrorText>{error}</ErrorText>;
  if (!d) return <p className="text-sm text-neutral-500">Loading</p>;
  const isRoot = !d.event.parentId;

  async function patch(body: object) {
    await api(`/api/events/${id}`, { method: "PATCH", body: JSON.stringify(body) });
    await load();
  }

  return (
    <div className="space-y-6">
      <nav className="text-sm text-neutral-500">
        <Link href="/dashboard" className="hover:underline">
          Events
        </Link>
        {d.breadcrumb.map((b) => (
          <span key={b.id}>
            {" / "}
            <Link href={`/dashboard/events/${b.id}`} className="hover:underline">
              {b.name}
            </Link>
          </span>
        ))}
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{d.event.name}</h1>
          <p className="text-sm text-neutral-600">
            {d.event.eventDate ?? "No date"} · {Object.values(d.counts).reduce((a, b) => a + b, 0)} files
            {busy ? ` · processing ${busy}` : ""}
            {d.counts.failed ? ` · ${d.counts.failed} failed` : ""}
          </p>
        </div>
        {isRoot && (
          <Button variant={d.event.published ? "secondary" : "primary"} onClick={() => patch({ published: !d.event.published })}>
            {d.event.published ? "Unpublish" : "Publish"}
          </Button>
        )}
      </div>

      {isRoot && <ExpiryNotice eventId={id} />}

      <ShareCard d={d} onPatch={patch} onRotate={load} />

      <Card>
        <h2 className="mb-3 font-medium">Sub-events</h2>
        {d.children.length ? (
          <ul className="mb-4 flex flex-wrap gap-2">
            {d.children.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/dashboard/events/${c.id}`}
                  className="block rounded-lg border border-neutral-200 px-3 py-2 text-sm hover:bg-neutral-50"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-4 text-sm text-neutral-500">None yet. Split a wedding into Haldi, Sangeet, Reception.</p>
        )}
        <CreateEventForm parentId={id} onCreated={load} />
      </Card>

      <Uploader eventId={id} onUploaded={load} />

      <PhotoGrid photos={photos} onDeleted={load} />

      <DangerZone
        label={isRoot ? "Delete event" : "Delete sub-event"}
        onConfirm={async () => {
          await api(`/api/events/${id}`, { method: "DELETE" });
          router.push(d.event.parentId ? `/dashboard/events/${d.event.parentId}` : "/dashboard");
        }}
      />
    </div>
  );
}

function ShareCard({ d, onPatch, onRotate }: { d: Detail; onPatch: (b: object) => Promise<void>; onRotate: () => void }) {
  const [pinError, setPinError] = useState("");
  const isRoot = !d.event.parentId;
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-medium">Share links</h2>
        <p className="text-sm text-neutral-600">
          {d.event.published || !isRoot
            ? "Both links ask for the PIN. Links include all sub-events below this one."
            : "Publish the event before sharing. Links show nothing until then."}
        </p>
      </div>
      <LinkRow label="Find my photos (selfie only)" url={d.event.links.match} />
      <LinkRow label="Full gallery + selfie search" url={d.event.links.full} />
      <ShareExtras eventName={d.event.name} links={d.event.links} />
      <div className="flex flex-wrap items-end gap-3 border-t border-neutral-100 pt-4">
        <form
          className="flex items-end gap-2"
          action={async (f) => {
            setPinError("");
            try {
              await onPatch({ pin: String(f.get("pin")) });
            } catch (e) {
              setPinError((e as Error).message);
            }
          }}
        >
          <Input
            label={isRoot ? "Change PIN" : d.event.hasOwnPin ? "Change own PIN" : "Set own PIN (uses parent PIN now)"}
            name="pin"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            required
            className="w-28"
          />
          <Button variant="secondary">Save</Button>
        </form>
        {!isRoot && d.event.hasOwnPin && (
          <Button variant="ghost" onClick={() => onPatch({ clearPin: true })}>
            Use parent PIN
          </Button>
        )}
        <TwoStepButton
          label="New links"
          confirmLabel="Old links stop working. Confirm"
          onConfirm={async () => {
            await api(`/api/events/${d.event.id}/rotate-links`, { method: "POST" });
            onRotate();
          }}
        />
      </div>
      <ErrorText>{pinError}</ErrorText>
    </Card>
  );
}

function LinkRow({ label, url }: { label: string; url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <p className="mb-1 text-sm font-medium">{label}</p>
      <div className="flex gap-2">
        <input readOnly value={url} className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm" />
        <Button
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}

const STATUS_LABEL: Record<string, string> = {
  uploading: "Uploading",
  pending: "Queued",
  processing: "Processing",
  failed: "Failed",
};

function PhotoGrid({ photos, onDeleted }: { photos: Photo[]; onDeleted: () => void }) {
  if (!photos.length) return null;
  return (
    <Card>
      <h2 className="mb-3 font-medium">Files in this event</h2>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
        {photos.map((p) => (
          <li key={p.id} className="group relative aspect-square overflow-hidden rounded-lg bg-neutral-100">
            {p.status === "ready" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.urls.thumb} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center p-2 text-center text-xs text-neutral-500">
                {STATUS_LABEL[p.status] ?? p.status}
                <br />
                {p.name}
              </div>
            )}
            {p.kind === "video" && (
              <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white">Video</span>
            )}
            {p.status === "ready" && (
              <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 text-xs text-white">
                {p.faceCount} {p.faceCount === 1 ? "face" : "faces"}
              </span>
            )}
            <div className="absolute right-1 top-1 hidden group-hover:block">
              <TwoStepButton
                small
                label="Delete"
                confirmLabel="Sure?"
                onConfirm={async () => {
                  await api(`/api/photos/${p.id}`, { method: "DELETE" });
                  onDeleted();
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Destructive action without a browser dialog: first click arms, second click runs. */
function TwoStepButton({
  label,
  confirmLabel,
  onConfirm,
  small,
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  small?: boolean;
}) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <Button
      variant="danger"
      disabled={busy}
      className={small ? "px-2 py-1 text-xs" : ""}
      onClick={async () => {
        if (!armed) return setArmed(true);
        setBusy(true);
        await onConfirm().finally(() => setBusy(false));
        setArmed(false);
      }}
    >
      {armed ? confirmLabel : label}
    </Button>
  );
}

function DangerZone({ label, onConfirm }: { label: string; onConfirm: () => Promise<void> }) {
  return (
    <div className="flex justify-end border-t border-neutral-200 pt-6">
      <TwoStepButton label={label} confirmLabel="Deletes all photos too. Confirm" onConfirm={onConfirm} />
    </div>
  );
}
