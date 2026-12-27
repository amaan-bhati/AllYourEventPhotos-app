import { expiryFor } from "@/app-ext/expiry";
import { handle } from "@/lib/http";
import { resolveLink } from "@/lib/share";

/** Public: when a shared event's photos go away. Reveals only a date. */
export const GET = handle(async (_req: Request, ctx: { params: Promise<{ token: string }> }) => {
  const { token } = await ctx.params;
  const link = await resolveLink(token);
  return Response.json({ expiresAt: await expiryFor(link.event.id) });
});
