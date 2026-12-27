import { eq } from "drizzle-orm";
import { z } from "zod";
import { eventShowcase } from "@/app-ext/schema";
import { candidates, MAX_SHOWCASE, pickable } from "@/app-ext/showcase";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { ownedEvent, subtreeIds } from "@/lib/events";
import { fail, handle, parseJson } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** Host: current guest page settings plus every photo that can be picked. */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const event = await ownedEvent(user.id, id);
  const [row] = await db().select().from(eventShowcase).where(eq(eventShowcase.eventId, id));
  return Response.json({
    headline: row?.headline ?? "",
    description: event.description ?? "",
    coverPhotoId: row?.coverPhotoId ?? null,
    photoIds: row?.photoIds ?? [],
    candidates: await candidates(await subtreeIds(id)),
  });
});

const Body = z.object({
  headline: z.string().trim().max(120),
  description: z.string().trim().max(1000),
  coverPhotoId: z.uuid().nullable(),
  photoIds: z.array(z.uuid()).max(MAX_SHOWCASE, `Pick at most ${MAX_SHOWCASE} photos`),
});

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  await ownedEvent(user.id, id);
  const body = await parseJson(req, Body);
  const photoIds = [...new Set(body.photoIds)];

  // Only photos from this event or its sub-events can be made public.
  const wanted = [...photoIds, ...(body.coverPhotoId ? [body.coverPhotoId] : [])];
  const allowed = await pickable(await subtreeIds(id), wanted);
  if (wanted.some((pid) => !allowed.has(pid))) fail(400, "Pick photos from this event");

  const values = { headline: body.headline || null, coverPhotoId: body.coverPhotoId, photoIds, updatedAt: new Date() };
  await db().transaction(async (tx) => {
    await tx
      .insert(eventShowcase)
      .values({ eventId: id, ...values })
      .onConflictDoUpdate({ target: eventShowcase.eventId, set: values });
    await tx
      .update(events)
      .set({ description: body.description || null, updatedAt: new Date() })
      .where(eq(events.id, id));
  });
  return Response.json({ ok: true });
});
