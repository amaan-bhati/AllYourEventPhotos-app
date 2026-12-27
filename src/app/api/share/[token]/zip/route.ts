import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { fail, handle } from "@/lib/http";
import { assertInScope, requireAccess } from "@/lib/share";
import { zipResponse } from "@/lib/zip";

/** Full links only: every ready original in one event (`?e=`), as a zip. */
export const GET = handle(async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  const { token } = await ctx.params;
  const link = await requireAccess(token);
  if (link.level !== "full") fail(403, "This link only shows photos you appear in");
  const eventId = new URL(req.url).searchParams.get("e") ?? link.event.id;
  assertInScope(link.scope, eventId);
  const rows = await db()
    .select({ name: photos.originalName, key: photos.storageKey, date: photos.createdAt, taken: photos.takenAt })
    .from(photos)
    .where(and(eq(photos.eventId, eventId), eq(photos.status, "ready")))
    .orderBy(asc(sql`coalesce(${photos.takenAt}, ${photos.createdAt})`));
  if (!rows.length) fail(404, "No photos here yet");
  return zipResponse(
    rows.map((r) => ({ name: r.name, key: r.key, date: r.taken ?? r.date })),
    link.event.name,
  );
});
