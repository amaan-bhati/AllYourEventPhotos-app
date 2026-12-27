import { and, eq, inArray } from "drizzle-orm";
import { eventShowcase } from "@/app-ext/schema";
import { db } from "@/db";
import { events, photos } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/http";
import { mediaUrl } from "@/lib/media";

/** Host dashboard: cover thumbnail per event, keyed by event id. */
export const GET = handle(async () => {
  const user = await requireUser();
  const rows = await db()
    .select({ eventId: eventShowcase.eventId, photoId: eventShowcase.coverPhotoId })
    .from(eventShowcase)
    .innerJoin(events, eq(events.id, eventShowcase.eventId))
    .where(eq(events.ownerId, user.id));
  const ids = rows.flatMap((r) => (r.photoId ? [r.photoId] : []));
  const ready = ids.length
    ? await db()
        .select({ id: photos.id })
        .from(photos)
        .where(and(inArray(photos.id, ids), eq(photos.status, "ready")))
    : [];
  const ok = new Set(ready.map((p) => p.id));
  const covers: Record<string, string> = {};
  for (const r of rows) if (r.photoId && ok.has(r.photoId)) covers[r.eventId] = mediaUrl(r.photoId, "preview");
  return Response.json({ covers });
});
