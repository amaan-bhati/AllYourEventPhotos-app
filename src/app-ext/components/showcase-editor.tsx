"use client";

import { Check, Eye, ImagePlus, Lock, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { FadeImg } from "@/components/client-ui";
import { api, Badge, Button, buttonClass, cx, ErrorText, Input, SectionTitle, Skeleton } from "@/components/ui";
import type { ShowcasePhoto } from "../showcase";

const MAX = 8;

type State = { headline: string; description: string; coverPhotoId: string | null; photoIds: string[] };
type Loaded = State & { candidates: ShowcasePhoto[] };

const same = (a: State, b: State) =>
  a.headline === b.headline &&
  a.description === b.description &&
  a.coverPhotoId === b.coverPhotoId &&
  a.photoIds.join() === b.photoIds.join();

/** Host: headline, description, cover and showcase photos for the guest page, with a live phone preview. */
export function ShowcaseEditor({ eventId, name, previewUrl }: { eventId: string; name: string; previewUrl: string }) {
  const [saved, setSaved] = useState<State | null>(null);
  const [draft, setDraft] = useState<State | null>(null);
  const [candidates, setCandidates] = useState<ShowcasePhoto[]>([]);
  const [picker, setPicker] = useState<"cover" | "photos" | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      api<Loaded>(`/api/app/events/${eventId}/showcase`).then(({ candidates, ...s }) => {
        setCandidates(candidates);
        return s;
      }),
    [eventId],
  );

  useEffect(() => {
    load().then(
      (s) => {
        setSaved(s);
        setDraft(s);
      },
      (e: Error) => setError(e.message),
    );
  }, [load]);

  if (!draft || !saved) {
    return (
      <div className="rounded-xl border border-line bg-surface p-5">
        <Skeleton className="h-4 w-28" />
        <div className="mt-5 grid gap-5 sm:grid-cols-[200px_1fr]">
          <Skeleton className="aspect-[9/16] rounded-[28px]" />
          <div className="space-y-4">
            <Skeleton className="h-10" />
            <Skeleton className="h-24" />
            <Skeleton className="h-16" />
          </div>
        </div>
        <ErrorText>{error}</ErrorText>
      </div>
    );
  }

  const byId = new Map(candidates.map((c) => [c.id, c]));
  const cover = draft.coverPhotoId ? byId.get(draft.coverPhotoId) : undefined;
  const picked = draft.photoIds.flatMap((id) => byId.get(id) ?? []);
  const dirty = !same(draft, saved);
  const set = (patch: Partial<State>) => setDraft({ ...draft, ...patch });

  async function save() {
    setBusy(true);
    setError("");
    try {
      await api(`/api/app/events/${eventId}/showcase`, { method: "PUT", body: JSON.stringify(draft) });
      setSaved(draft);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function openPicker(kind: "cover" | "photos") {
    setPicker(kind);
    load().catch(() => {});
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="px-5 pt-5">
        <SectionTitle
          sub="The first thing guests see when they open your link."
          action={
            <a href={previewUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "sm")}>
              <Eye className="size-3.5" /> Preview
            </a>
          }
        >
          Guest page
        </SectionTitle>
      </div>

      <div className="grid gap-6 px-5 pb-5 sm:grid-cols-[200px_minmax(0,1fr)]">
        <PhonePreview name={name} state={draft} cover={cover} photos={picked} />

        <div className="min-w-0 space-y-5">
          <Input
            label="Headline"
            value={draft.headline}
            maxLength={120}
            placeholder={name}
            onChange={(e) => set({ headline: e.target.value })}
            hint="Big title on the cover. Leave empty to use the event name."
          />
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-fg-2">Description</span>
            <textarea
              value={draft.description}
              maxLength={1000}
              rows={3}
              placeholder="Three days of haldi, vows and dancing. Find yourself in every frame."
              onChange={(e) => set({ description: e.target.value })}
              className="w-full resize-none rounded-lg border border-line-2 bg-surface px-3 py-2.5 text-sm leading-relaxed text-fg outline-none transition-[border-color,box-shadow] placeholder:text-fg-3 hover:border-fg-3 focus:border-accent focus:shadow-[0_0_0_3px_var(--ring)]"
            />
          </label>

          <div>
            <p className="mb-1.5 text-[13px] font-medium text-fg-2">Cover photo</p>
            <button
              type="button"
              onClick={() => openPicker("cover")}
              className="focus-ring group flex w-full items-center gap-3 rounded-lg border border-line-2 p-2 text-left transition-colors hover:border-fg-3"
            >
              <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                {cover ? (
                  <FadeImg src={cover.urls.thumb} className="size-full object-cover" />
                ) : (
                  <ImagePlus className="absolute inset-0 m-auto size-5 text-fg-3" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{cover ? "Change cover" : "Choose a cover"}</span>
                <span className="block text-xs text-fg-3">Shown whole, never cropped</span>
              </span>
            </button>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-[13px] font-medium text-fg-2">Showcase photos</p>
              <Badge>
                {picked.length} / {MAX}
              </Badge>
            </div>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
              {picked.map((p, i) => (
                <div key={p.id} className="group relative aspect-square animate-pop overflow-hidden rounded-md bg-muted">
                  <FadeImg src={p.urls.thumb} className="size-full object-cover" />
                  <span className="absolute left-1 top-1 grid size-4 place-items-center rounded-full bg-black/60 font-mono text-[9px] text-white">
                    {i + 1}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove"
                    onClick={() => set({ photoIds: draft.photoIds.filter((id) => id !== p.id) })}
                    className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-black/60 text-white opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
              {picked.length < MAX && (
                <button
                  type="button"
                  onClick={() => openPicker("photos")}
                  className="focus-ring grid aspect-square place-items-center rounded-md border border-dashed border-line-2 text-fg-3 transition-colors hover:border-fg-3 hover:text-fg"
                  aria-label="Add showcase photos"
                >
                  <ImagePlus className="size-4" />
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-fg-3">6 to 8 looks best. Shown as a Pinterest-style wall on the PIN page.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/50 px-5 py-3">
        <p className="flex items-center gap-1.5 text-xs text-fg-3">
          <Lock className="size-3" /> Anyone with the link sees these before the PIN. No downloads.
        </p>
        <div className="flex items-center gap-2">
          <ErrorText>{error}</ErrorText>
          {dirty && !busy && (
            <Button variant="ghost" size="sm" onClick={() => setDraft(saved)}>
              Discard
            </Button>
          )}
          <Button size="sm" loading={busy} disabled={!dirty && !done} onClick={save}>
            {done ? (
              <>
                <Check className="size-3.5" /> Saved
              </>
            ) : (
              "Save"
            )}
          </Button>
        </div>
      </div>

      {picker && (
        <Picker
          mode={picker}
          candidates={candidates}
          selected={picker === "cover" ? (draft.coverPhotoId ? [draft.coverPhotoId] : []) : draft.photoIds}
          onDone={(ids) => {
            set(picker === "cover" ? { coverPhotoId: ids[0] ?? null } : { photoIds: ids });
            setPicker(null);
          }}
          onClose={() => setPicker(null)}
        />
      )}
    </div>
  );
}

/** Live phone mockup of the guest PIN page. */
function PhonePreview({
  name,
  state,
  cover,
  photos,
}: {
  name: string;
  state: State;
  cover?: ShowcasePhoto;
  photos: ShowcasePhoto[];
}) {
  return (
    <div className="mx-auto w-[200px]">
      <div className="relative aspect-[9/18.5] overflow-hidden rounded-[30px] border-[5px] border-fg/90 bg-black text-white shadow-[0_20px_50px_-20px_rgb(0_0_0/0.5)]">
        <div className="absolute left-1/2 top-1.5 z-10 h-3.5 w-14 -translate-x-1/2 rounded-full bg-black" />
        <div className="h-full overflow-hidden">
          <div className="relative isolate px-3 pb-3 pt-7">
            {cover && (
              <>
                <FadeImg
                  key={`bg-${cover.id}`}
                  src={cover.urls.thumb}
                  className="absolute inset-0 -z-10 size-full scale-125 object-cover opacity-55 blur-2xl saturate-150"
                />
                <div className="absolute inset-0 -z-10 bg-black/65" />
                <FadeImg
                  key={cover.id}
                  src={cover.urls.preview}
                  className="mx-auto max-h-[120px] w-auto max-w-full rounded-md object-contain shadow-lg ring-1 ring-white/10"
                />
              </>
            )}
            <div className={cover ? "mt-2.5" : "mt-16"}>
              <p className="line-clamp-2 text-[15px] font-semibold leading-[1] tracking-tight">{state.headline || name}</p>
              {state.description && <p className="mt-1 line-clamp-2 text-[7px] leading-snug text-white/75">{state.description}</p>}
              <div className="mt-2 rounded-lg border border-white/15 bg-white/10 p-1.5 backdrop-blur">
                <p className="text-[6px] text-white/80">Enter the PIN</p>
                <div className="mt-1 grid grid-cols-4 gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className="h-3.5 rounded-[3px] border border-white/25 bg-black/30" />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-1 p-1">
            {[0, 1].map((c) => (
              <div key={c} className="flex flex-1 flex-col gap-1">
                {photos
                  .filter((_, i) => i % 2 === c)
                  .map((p) => (
                    <FadeImg key={p.id} src={p.urls.thumb} className="w-full rounded-[4px] object-cover" />
                  ))}
                {!photos.length && <span className="h-10 rounded-[4px] bg-white/10" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Bottom sheet on phones, dialog on desktop. Cover is single pick; showcase keeps pick order. */
function Picker({
  mode,
  candidates,
  selected,
  onDone,
  onClose,
}: {
  mode: "cover" | "photos";
  candidates: ShowcasePhoto[];
  selected: string[];
  onDone: (ids: string[]) => void;
  onClose: () => void;
}) {
  const [ids, setIds] = useState(selected);
  const single = mode === "cover";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const toggle = (id: string) => {
    if (single) return setIds([id]);
    setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < MAX ? [...cur, id] : cur));
  };

  return (
    <div className="fixed inset-0 z-50 flex animate-fade items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal
        onClick={(e) => e.stopPropagation()}
        className="flex h-[88svh] w-full max-w-4xl animate-enter flex-col overflow-hidden rounded-t-2xl border border-line bg-surface sm:h-[80vh] sm:rounded-2xl"
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line-2 sm:hidden" />
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div>
            <p className="font-semibold tracking-tight">{single ? "Choose a cover" : "Pick showcase photos"}</p>
            <p className="text-xs text-fg-3">
              {single ? "Shown at its original size and shape. Portrait or landscape both work." : `Up to ${MAX}. Tap in the order you want them shown.`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!single && (
              <Badge>
                {ids.length} / {MAX}
              </Badge>
            )}
            <Button size="sm" onClick={() => onDone(ids)}>
              Done
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 sm:p-3">
          {candidates.length ? (
            <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {candidates.map((c, i) => {
                const n = ids.indexOf(c.id);
                const on = n > -1;
                return (
                  <li key={c.id} className="animate-pop" style={{ animationDelay: `${Math.min(i, 30) * 12}ms` }}>
                    <button
                      type="button"
                      onClick={() => toggle(c.id)}
                      className={cx(
                        "focus-ring relative block aspect-square w-full overflow-hidden rounded-lg bg-muted transition-transform duration-150",
                        on && "scale-[0.93]",
                      )}
                    >
                      <FadeImg src={c.urls.thumb} loading="lazy" className="size-full object-cover" />
                      <span className={cx("absolute inset-0 rounded-lg ring-inset transition-shadow", on && "ring-[3px] ring-accent")} />
                      <span
                        className={cx(
                          "absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full border-2 font-mono text-[11px] font-semibold transition-all",
                          on ? "border-accent bg-accent text-white" : "border-white/90 bg-black/25",
                        )}
                      >
                        {on && (single ? <Check className="size-3.5" strokeWidth={3} /> : n + 1)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="grid h-full place-items-center p-10 text-center text-sm text-fg-3">
              Upload photos first. They show up here once processed.
            </div>
          )}
        </div>
        <div className="flex justify-end border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
