import { expiresAt } from "@/app-ext/expiry";
import { requireUser } from "@/lib/auth";
import { ancestry, ownedEvent } from "@/lib/events";
import { handle } from "@/lib/http";

export const GET = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  await ownedEvent(user.id, id);
  const root = (await ancestry(id)).at(-1)!;
  return Response.json({ expiresAt: expiresAt(root.createdAt) });
});
