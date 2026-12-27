import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { ancestry, hashPin, MAX_DEPTH, newTokens, ownedEvent, PIN_PATTERN } from "@/lib/events";
import { fail, handle, parseJson } from "@/lib/http";

const Body = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  description: z.string().trim().max(1000).optional(),
  eventDate: z.iso.date().optional(),
  parentId: z.uuid().optional(),
  pin: z.string().regex(PIN_PATTERN, "PIN must be 4 digits").optional(),
});

/** Top-level events of the signed-in admin, with photo counts including sub-events. */
export const GET = handle(async () => {
  const user = await requireUser();
  const all = await db()
    .select({
      id: events.id,
      parentId: events.parentId,
      name: events.name,
      eventDate: events.eventDate,
      published: events.published,
      createdAt: events.createdAt,
      // Qualified on purpose: a bare "id" here would resolve to photos.id and always count 0.
      photoCount: sql<number>`(select count(*)::int from photos p where p.event_id = "events"."id")`,
    })
    .from(events)
    .where(eq(events.ownerId, user.id))
    .orderBy(desc(events.createdAt));
  const rootOf = (id: string): string => {
    const e = all.find((x) => x.id === id)!;
    return e.parentId ? rootOf(e.parentId) : e.id;
  };
  const totals = new Map<string, number>();
  for (const e of all) totals.set(rootOf(e.id), (totals.get(rootOf(e.id)) ?? 0) + e.photoCount);
  const roots = all
    .filter((e) => !e.parentId)
    .map((e) => ({
      id: e.id,
      name: e.name,
      eventDate: e.eventDate,
      published: e.published,
      createdAt: e.createdAt,
      photoCount: totals.get(e.id) ?? 0,
    }));
  return Response.json({ events: roots });
});

/** Creates an event, or a sub-event when parentId is set. */
export const POST = handle(async (req: Request) => {
  const user = await requireUser();
  const body = await parseJson(req, Body);
  if (body.parentId) {
    await ownedEvent(user.id, body.parentId);
    if ((await ancestry(body.parentId)).length >= MAX_DEPTH) {
      fail(400, `Sub-events can nest at most ${MAX_DEPTH} levels`);
    }
  } else if (!body.pin) {
    fail(400, "A 4 digit PIN is required for a top-level event");
  }
  const [created] = await db()
    .insert(events)
    .values({
      ownerId: user.id,
      parentId: body.parentId ?? null,
      name: body.name,
      description: body.description || null,
      eventDate: body.eventDate ?? null,
      pinHash: body.pin ? await hashPin(body.pin) : null,
      ...newTokens(),
    })
    .returning({ id: events.id });
  return Response.json({ id: created.id }, { status: 201 });
});
