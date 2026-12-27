import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { photos, type Event } from "@/db/schema";
import { mediaUrl } from "@/lib/media";
import { eventShowcase } from "./schema";

export const MAX_SHOWCASE = 8;

export type ShowcasePhoto = {
  id: string;
  kind: "image" | "video";
  width: number | null;
  height: number | null;
  urls: { thumb: string; preview: string };
};

export type Showcase = {
  name: string;
  headline: string;
  description: string | null;
  eventDate: string | null;
  cover: ShowcasePhoto | null;
  photos: ShowcasePhoto[];
};

/** Preview-only URLs: the showcase is public, so it never hands out originals. */
const toPhoto = (p: Omit<ShowcasePhoto, "urls">): ShowcasePhoto => ({
  ...p,
  urls: { thumb: mediaUrl(p.id, "thumb"), preview: mediaUrl(p.id, "preview") },
});

/** Ready photos by id, in the given order. Deleted or unprocessed ones drop out. */
export async function readyPhotos(ids: string[]): Promise<ShowcasePhoto[]> {
  if (!ids.length) return [];
  const rows = await db()
    .select({ id: photos.id, kind: photos.kind, width: photos.width, height: photos.height })
    .from(photos)
    .where(and(inArray(photos.id, ids), eq(photos.status, "ready")));
  return ids.flatMap((id) => rows.find((r) => r.id === id) ?? []).map(toPhoto);
}

/**
 * Guest page for an event. `chain` is the event and its ancestors (self first):
 * a sub-event without its own cover or photos borrows the closest parent's.
 */
export async function resolveShowcase(chain: Event[]): Promise<Showcase> {
  const self = chain[0];
  const rows = await db()
    .select()
    .from(eventShowcase)
    .where(inArray(eventShowcase.eventId, chain.map((e) => e.id)));
  const byId = new Map(rows.map((r) => [r.eventId, r]));
  const own = byId.get(self.id);
  const visual = chain.map((e) => byId.get(e.id)).find((r) => r && (r.coverPhotoId || r.photoIds.length));
  const [cover] = visual?.coverPhotoId ? await readyPhotos([visual.coverPhotoId]) : [];
  return {
    name: self.name,
    headline: own?.headline || self.name,
    description: self.description,
    eventDate: self.eventDate ?? chain.find((e) => e.eventDate)?.eventDate ?? null,
    cover: cover ?? null,
    photos: await readyPhotos(visual?.photoIds ?? []),
  };
}

/** Photos a host can pick from: ready images anywhere in the event's subtree. */
export async function candidates(scope: string[]): Promise<ShowcasePhoto[]> {
  const rows = await db()
    .select({ id: photos.id, kind: photos.kind, width: photos.width, height: photos.height })
    .from(photos)
    .where(and(inArray(photos.eventId, scope), eq(photos.status, "ready"), eq(photos.kind, "image")))
    .orderBy(asc(sql`coalesce(${photos.takenAt}, ${photos.createdAt})`))
    .limit(600);
  return rows.map(toPhoto);
}

/** The subset of `ids` that are ready images inside `scope` (safe to make public). */
export async function pickable(scope: string[], ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const rows = await db()
    .select({ id: photos.id })
    .from(photos)
    .where(
      and(inArray(photos.id, ids), inArray(photos.eventId, scope), eq(photos.status, "ready"), eq(photos.kind, "image")),
    );
  return new Set(rows.map((r) => r.id));
}
