import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { events, photos } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { ancestry, hashPin, ownedEvent, PIN_PATTERN, shareLinks, subtreeIds } from "@/lib/events";
import { handle, parseJson } from "@/lib/http";
import { deleteObjects } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

const Patch = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  eventDate: z.iso.date().nullable().optional(),
  pin: z.string().regex(PIN_PATTERN, "PIN must be 4 digits").optional(),
  clearPin: z.boolean().optional(),
  published: z.boolean().optional(),
});

/** Event detail: breadcrumb, sub-events, share links and processing counts. */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const event = await ownedEvent(user.id, id);
  const chain = await ancestry(id);
  const children = await db()
    .select({ id: events.id, name: events.name, eventDate: events.eventDate })
    .from(events)
    .where(eq(events.parentId, id))
    .orderBy(asc(events.createdAt));
  const counts = await db()
    .select({ status: photos.status, n: sql<number>`count(*)::int` })
    .from(photos)
    .where(eq(photos.eventId, id))
    .groupBy(photos.status);
  return Response.json({
    event: {
      id: event.id,
      parentId: event.parentId,
      name: event.name,
      description: event.description,
      eventDate: event.eventDate,
      published: event.published,
      hasOwnPin: Boolean(event.pinHash),
      links: shareLinks(event),
    },
    breadcrumb: chain.reverse().map((e) => ({ id: e.id, name: e.name })),
    children,
    counts: Object.fromEntries(counts.map((c) => [c.status, c.n])),
  });
});

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const event = await ownedEvent(user.id, id);
  const body = await parseJson(req, Patch);
  const set: Partial<typeof events.$inferInsert> = { updatedAt: new Date() };
  if (body.name !== undefined) set.name = body.name;
  if (body.description !== undefined) set.description = body.description || null;
  if (body.eventDate !== undefined) set.eventDate = body.eventDate;
  if (body.published !== undefined) set.published = body.published;
  if (body.pin) set.pinHash = await hashPin(body.pin);
  if (body.clearPin && event.parentId) set.pinHash = null; // roots always keep a PIN
  await db().update(events).set(set).where(eq(events.id, id));
  return Response.json({ ok: true });
});

/** Deletes the event, its sub-events, photos and stored files. */
export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  await ownedEvent(user.id, id);
  const ids = await subtreeIds(id);
  const keys = await db()
    .select({ a: photos.storageKey, b: photos.thumbKey, c: photos.previewKey })
    .from(photos)
    .where(sql`${photos.eventId} in ${ids}`);
  await db().delete(events).where(eq(events.id, id));
  await deleteObjects(keys.flatMap((k) => [k.a, k.b, k.c]).filter((k): k is string => !!k));
  return Response.json({ ok: true });
});
