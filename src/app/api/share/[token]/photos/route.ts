import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { fail, handle } from "@/lib/http";
import { photoUrls } from "@/lib/media";
import { assertInScope, requireAccess } from "@/lib/share";

const PAGE = 120;

/** Full links only: ready photos of one event in the link's scope, oldest first. */
export const GET = handle(async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  const { token } = await ctx.params;
  const link = await requireAccess(token);
  if (link.level !== "full") fail(403, "This link only shows photos you appear in");
  const q = new URL(req.url).searchParams;
  const eventId = q.get("e") ?? link.event.id;
  assertInScope(link.scope, eventId);
  const offset = Math.max(0, Number(q.get("offset")) || 0);
  const rows = await db()
    .select({ id: photos.id, kind: photos.kind, width: photos.width, height: photos.height })
    .from(photos)
    .where(and(eq(photos.eventId, eventId), eq(photos.status, "ready")))
    .orderBy(asc(sql`coalesce(${photos.takenAt}, ${photos.createdAt})`), asc(photos.id))
    .limit(PAGE + 1)
    .offset(offset);
  return Response.json({
    photos: rows.slice(0, PAGE).map((p) => ({ ...p, urls: photoUrls(p) })),
    nextOffset: rows.length > PAGE ? offset + PAGE : null,
  });
});
