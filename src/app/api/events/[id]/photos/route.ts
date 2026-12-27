import { and, desc, eq, lt } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { assertQuota } from "@/app-ext/quota";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { ownedEvent } from "@/lib/events";
import { fail, handle, isUniqueViolation } from "@/lib/http";
import { photoUrls } from "@/lib/media";
import { deleteObjects, objectKey, putStream } from "@/lib/storage";
import { classify, hashingStream } from "@/lib/upload";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Upload one file. Body is the raw file; `?name=` carries the file name.
 * The file streams to storage; the face worker picks it up from status=pending.
 */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const user = await requireUser();
  const { id: eventId } = await ctx.params;
  await ownedEvent(user.id, eventId);
  const name = new URL(req.url).searchParams.get("name")?.slice(0, 255);
  if (!name || !req.body) fail(400, "File and ?name= are required");
  const type = classify(name) ?? fail(415, "Only photos and videos are supported");
  await assertQuota(user.id, Number(req.headers.get("content-length")) || 0);

  const photoId = randomUUID();
  const storageKey = objectKey(eventId, photoId, `original.${type.ext}`);
  await db().insert(photos).values({
    id: photoId,
    eventId,
    kind: type.kind,
    originalName: name,
    mimeType: type.mime,
    sizeBytes: 0,
    storageKey,
  });

  const { stream, result } = hashingStream(req.body, env().MAX_UPLOAD_MB * 1024 * 1024);
  try {
    await putStream(storageKey, stream, type.mime);
  } catch (err) {
    await db().delete(photos).where(eq(photos.id, photoId));
    await deleteObjects([storageKey]);
    if ((err as Error).message === "too_large") fail(413, `Files must be under ${env().MAX_UPLOAD_MB} MB`);
    throw err;
  }

  const { size, sha256 } = result();
  try {
    await db()
      .update(photos)
      .set({ sizeBytes: size, sha256, status: "pending" })
      .where(eq(photos.id, photoId));
  } catch (err) {
    // Same bytes already uploaded to this event: drop the copy.
    if (!isUniqueViolation(err)) throw err;
    await db().delete(photos).where(eq(photos.id, photoId));
    await deleteObjects([storageKey]);
    return Response.json({ duplicate: true });
  }
  return Response.json({ id: photoId }, { status: 201 });
});

/** Photos directly in this event, newest first. `?before=<iso>` pages back. */
export const GET = handle(async (req: Request, ctx: Ctx) => {
  const user = await requireUser();
  const { id: eventId } = await ctx.params;
  await ownedEvent(user.id, eventId);
  const before = new URL(req.url).searchParams.get("before");
  const rows = await db()
    .select()
    .from(photos)
    .where(and(eq(photos.eventId, eventId), before ? lt(photos.createdAt, new Date(before)) : undefined))
    .orderBy(desc(photos.createdAt))
    .limit(200);
  return Response.json({
    photos: rows.map((p) => ({
      id: p.id,
      kind: p.kind,
      name: p.originalName,
      status: p.status,
      faceCount: p.faceCount,
      createdAt: p.createdAt,
      urls: photoUrls(p),
    })),
    next: rows.length === 200 ? rows.at(-1)!.createdAt : null,
  });
});
