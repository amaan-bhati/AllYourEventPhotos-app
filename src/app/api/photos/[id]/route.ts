import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { events, photos } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { fail, handle } from "@/lib/http";
import { deleteObjects } from "@/lib/storage";

/** Deletes one photo (and its faces) owned by the signed-in admin. */
export const DELETE = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) fail(404, "Not found");
  const [p] = await db()
    .select({ photo: photos })
    .from(photos)
    .innerJoin(events, eq(events.id, photos.eventId))
    .where(and(eq(photos.id, id), eq(events.ownerId, user.id)));
  if (!p) fail(404, "Not found");
  await db().delete(photos).where(eq(photos.id, id));
  const { storageKey, thumbKey, previewKey } = p.photo;
  await deleteObjects([storageKey, thumbKey, previewKey].filter((k): k is string => !!k));
  return Response.json({ ok: true });
});
