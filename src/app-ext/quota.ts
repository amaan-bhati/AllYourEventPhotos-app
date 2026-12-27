import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { events, photos } from "@/db/schema";
import { fail } from "@/lib/http";

/** Free storage per admin account in MB. 0 turns the limit off (self-hosting). */
export const freeStorageBytes = () => Number(process.env.FREE_STORAGE_MB ?? 1024) * 1024 * 1024;

export async function usedBytes(userId: string): Promise<number> {
  const [row] = await db()
    .select({ total: sql<string>`coalesce(sum(${photos.sizeBytes}), 0)` })
    .from(photos)
    .innerJoin(events, eq(events.id, photos.eventId))
    .where(eq(events.ownerId, userId));
  return Number(row.total);
}

/** 402 when this upload would push the account past its free storage. */
export async function assertQuota(userId: string, incomingBytes: number): Promise<void> {
  const limit = freeStorageBytes();
  if (!limit) return;
  if ((await usedBytes(userId)) + incomingBytes > limit) {
    const size = limit >= 1024 ** 3 ? `${+(limit / 1024 ** 3).toFixed(1)} GB` : `${Math.round(limit / 1024 ** 2)} MB`;
    fail(402, `Free storage (${size}) is full. Delete files, upgrade, or self-host for unlimited storage.`);
  }
}
