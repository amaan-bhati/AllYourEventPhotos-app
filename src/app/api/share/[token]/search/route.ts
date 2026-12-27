import { sql } from "drizzle-orm";
import { db } from "@/db";
import { env } from "@/lib/env";
import { embedImage } from "@/lib/face";
import { clientIp, fail, handle } from "@/lib/http";
import { photoUrls } from "@/lib/media";
import { consume } from "@/lib/ratelimit";
import { requireAccess } from "@/lib/share";

const MAX_BYTES = 15 * 1024 * 1024;

/**
 * Selfie search across the link's event and its sub-events. The selfie goes to
 * the face service in memory and is never stored. Works for both link levels.
 */
export const POST = handle(async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  const { token } = await ctx.params;
  const link = await requireAccess(token);
  await consume(`search:${clientIp(req)}:${link.event.id}`, 30, 15);

  const form = await req.formData().catch(() => fail(400, "Send the selfie as form data"));
  const file = form.get("selfie");
  if (!(file instanceof Blob) || file.size === 0) fail(400, "Selfie is required");
  if (file.size > MAX_BYTES) fail(413, "Selfie must be under 15 MB");

  const faces = await embedImage(file);
  if (!faces.length) fail(422, "No face found. Use a clear, well lit photo of your face.");
  const vector = `[${faces[0].embedding.join(",")}]`;
  const maxDistance = 1 - env().MATCH_THRESHOLD;

  const rows = await db().execute<{ id: string; kind: string; width: number | null; height: number | null; similarity: number }>(sql`
    select p.id, p.kind, p.width, p.height, max(1 - (f.embedding <=> ${vector}::vector)) as similarity
    from faces f join photos p on p.id = f.photo_id
    where f.event_id in ${link.scope} and p.status = 'ready'
      and (f.embedding <=> ${vector}::vector) <= ${maxDistance}
    group by p.id, p.kind, p.width, p.height, p.taken_at, p.created_at
    order by coalesce(p.taken_at, p.created_at)
    limit 2000`);

  return Response.json({
    count: rows.length,
    photos: rows.map((p) => ({ id: p.id, kind: p.kind, width: p.width, height: p.height, similarity: Number(p.similarity), urls: photoUrls(p) })),
  });
});
