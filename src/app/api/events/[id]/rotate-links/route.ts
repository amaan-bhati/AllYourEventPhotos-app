import { eq } from "drizzle-orm";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { newTokens, ownedEvent } from "@/lib/events";
import { handle } from "@/lib/http";

/** Issues new share links; the old ones stop working at once. */
export const POST = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  await ownedEvent(user.id, id);
  await db()
    .update(events)
    .set({ ...newTokens(), updatedAt: new Date() })
    .where(eq(events.id, id));
  return Response.json({ ok: true });
});
