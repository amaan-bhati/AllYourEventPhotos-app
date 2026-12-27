import bcrypt from "bcryptjs";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { events, type Event } from "@/db/schema";
import { randomToken } from "./crypto";
import { env } from "./env";
import { fail } from "./http";

export const PIN_PATTERN = /^\d{4}$/;
export const MAX_DEPTH = 3;

export const hashPin = (pin: string) => bcrypt.hash(pin, 10);
export const verifyPin = (pin: string, hash: string) => bcrypt.compare(pin, hash);

export function shareLinks(e: Pick<Event, "matchToken" | "fullToken">) {
  const base = env().APP_URL.replace(/\/$/, "");
  return { match: `${base}/s/${e.matchToken}`, full: `${base}/s/${e.fullToken}` };
}

export const newTokens = () => ({ matchToken: randomToken(), fullToken: randomToken() });

/** The event if `userId` owns it, else 404 (no hint that it exists). */
export async function ownedEvent(userId: string, id: string): Promise<Event> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) fail(404, "Event not found");
  const [row] = await db()
    .select()
    .from(events)
    .where(and(eq(events.id, id), eq(events.ownerId, userId)));
  return row ?? fail(404, "Event not found");
}

/** The event followed by its parents, nearest first. */
export async function ancestry(id: string): Promise<Event[]> {
  const rows = await db().execute<Record<string, unknown>>(sql`
    with recursive chain as (
      select e.*, 0 as depth from events e where e.id = ${id}
      union all
      select p.*, c.depth + 1 from events p join chain c on p.id = c.parent_id
    )
    select id from chain order by depth`);
  const ids = rows.map((r) => r.id as string);
  if (!ids.length) return [];
  const all = await db().query.events.findMany({ where: (e, { inArray }) => inArray(e.id, ids) });
  return ids.map((i) => all.find((e) => e.id === i)!);
}

/** The event id plus every sub-event id below it. */
export async function subtreeIds(id: string): Promise<string[]> {
  const rows = await db().execute<{ id: string }>(sql`
    with recursive tree as (
      select id from events where id = ${id}
      union all
      select e.id from events e join tree t on e.parent_id = t.id
    )
    select id from tree`);
  return rows.map((r) => r.id);
}

/** Nearest PIN hash walking up the tree; every root has one. */
export function effectivePinHash(chain: Event[]): string | null {
  return chain.find((e) => e.pinHash)?.pinHash ?? null;
}

/** Links work only once the top-level event is published. */
export function isPublished(chain: Event[]): boolean {
  return chain.at(-1)?.published ?? false;
}
