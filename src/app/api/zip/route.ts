import { inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { fail, handle } from "@/lib/http";
import { verifyMedia } from "@/lib/media";
import { zipResponse } from "@/lib/zip";

const Items = z
  .array(z.object({ id: z.uuid(), exp: z.number(), sig: z.string() }))
  .min(1)
  .max(2000);

/**
 * Zip of selected photos. Each item carries the signature from its `download`
 * URL, so callers can only zip photos they were already allowed to download.
 * Expects a form post (fields: items = JSON, name) so the browser saves the file.
 */
export const POST = handle(async (req: Request) => {
  const form = await req.formData().catch(() => fail(400, "Expected form data"));
  const parsed = Items.safeParse(JSON.parse(String(form.get("items") ?? "[]")));
  if (!parsed.success) fail(400, "Invalid selection");
  for (const it of parsed.data) {
    if (!verifyMedia(it.id, "download", it.exp, it.sig)) fail(403, "Selection expired, reload the page");
  }
  const rows = await db()
    .select({ id: photos.id, name: photos.originalName, key: photos.storageKey, date: photos.createdAt })
    .from(photos)
    .where(inArray(photos.id, parsed.data.map((i) => i.id)));
  const name = String(form.get("name") ?? "photos").slice(0, 80) || "photos";
  return zipResponse(rows.map((r) => ({ name: r.name, key: r.key, date: r.date })), name);
});
