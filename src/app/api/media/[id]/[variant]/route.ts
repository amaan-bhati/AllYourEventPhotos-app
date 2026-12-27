import { eq } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { fail, handle } from "@/lib/http";
import { VARIANTS, verifyMedia, type Variant } from "@/lib/media";
import { presignGet } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string; variant: string }> };

/** Verifies a signed media URL, then redirects to a short-lived storage URL. */
export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { id, variant } = await ctx.params;
  const q = new URL(req.url).searchParams;
  if (!VARIANTS.includes(variant as Variant)) fail(404, "Not found");
  if (!verifyMedia(id, variant as Variant, Number(q.get("exp")), q.get("sig") ?? "")) {
    fail(403, "Link expired or invalid");
  }
  const [p] = await db().select().from(photos).where(eq(photos.id, id));
  if (!p) fail(404, "Not found");
  const key =
    variant === "thumb" ? p.thumbKey : variant === "preview" ? (p.previewKey ?? p.thumbKey) : p.storageKey;
  if (!key) fail(404, "Not ready yet");
  const url = await presignGet(key, variant === "download" ? p.originalName : undefined);
  return new Response(null, {
    status: 302,
    headers: { location: url, "cache-control": "private, max-age=300" },
  });
});
