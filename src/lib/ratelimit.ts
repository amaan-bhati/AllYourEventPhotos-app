import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { attempts } from "@/db/schema";
import { fail } from "./http";

const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

/** Throws 429 while `key` is locked out. */
export async function assertNotLocked(key: string): Promise<void> {
  const [row] = await db().select().from(attempts).where(eq(attempts.key, key));
  if (row?.lockedUntil && row.lockedUntil > new Date()) {
    const mins = Math.ceil((row.lockedUntil.getTime() - Date.now()) / 60000);
    fail(429, `Too many attempts. Try again in ${mins} min.`);
  }
}

/** Counts a failure; the 5th failure locks the key for 15 minutes. */
export async function recordFailure(key: string): Promise<void> {
  await db()
    .insert(attempts)
    .values({ key, failures: 1 })
    .onConflictDoUpdate({
      target: attempts.key,
      set: {
        failures: sql`case when ${attempts.lockedUntil} < now() then 1 else ${attempts.failures} + 1 end`,
        lockedUntil: sql`case when ${attempts.failures} + 1 >= ${MAX_FAILURES}
          then now() + make_interval(mins => ${LOCK_MINUTES}) else ${attempts.lockedUntil} end`,
        updatedAt: sql`now()`,
      },
    });
}

export async function clearFailures(key: string): Promise<void> {
  await db().delete(attempts).where(eq(attempts.key, key));
}

/** Fixed-window counter: allows `max` hits per `minutes` per key, then 429. */
export async function consume(key: string, max: number, minutes: number): Promise<void> {
  const [row] = await db()
    .insert(attempts)
    .values({ key, failures: 1, lockedUntil: sql`now() + make_interval(mins => ${minutes})` })
    .onConflictDoUpdate({
      target: attempts.key,
      set: {
        failures: sql`case when ${attempts.lockedUntil} < now() then 1 else ${attempts.failures} + 1 end`,
        lockedUntil: sql`case when ${attempts.lockedUntil} < now()
          then now() + make_interval(mins => ${minutes}) else ${attempts.lockedUntil} end`,
        updatedAt: sql`now()`,
      },
    })
    .returning({ hits: attempts.failures });
  if (row.hits > max) fail(429, "Too many requests. Try again in a few minutes.");
}
