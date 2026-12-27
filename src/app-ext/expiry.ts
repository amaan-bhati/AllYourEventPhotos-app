import { and, inArray, isNull, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { events, photos } from "@/db/schema";
import { ancestry, subtreeIds } from "@/lib/events";
import { deleteObjects } from "@/lib/storage";

/** Days a hosted event lives before it is deleted. 0 keeps events forever. */
export const ttlDays = () => Number(process.env.EVENT_TTL_DAYS ?? 0);

export function expiresAt(createdAt: Date): Date | null {
  const days = ttlDays();
  return days > 0 ? new Date(createdAt.getTime() + days * 86_400_000) : null;
}

/** Expiry of the top-level event that `eventId` belongs to. */
export async function expiryFor(eventId: string): Promise<Date | null> {
  const root = (await ancestry(eventId)).at(-1);
  return root ? expiresAt(root.createdAt) : null;
}

/** Deletes expired top-level events with their sub-events, photos, faces and files. */
export async function purgeExpired(): Promise<number> {
  const days = ttlDays();
  if (days <= 0) return 0;
  const expired = await db()
    .select({ id: events.id })
    .from(events)
    .where(and(isNull(events.parentId), lt(events.createdAt, sql`now() - make_interval(days => ${days})`)));
  for (const { id } of expired) {
    const ids = await subtreeIds(id);
    const keys = await db()
      .select({ a: photos.storageKey, b: photos.thumbKey, c: photos.previewKey })
      .from(photos)
      .where(inArray(photos.eventId, ids));
    await db().delete(events).where(inArray(events.id, [id]));
    await deleteObjects(keys.flatMap((k) => [k.a, k.b, k.c]).filter((k): k is string => !!k));
  }
  return expired.length;
}
