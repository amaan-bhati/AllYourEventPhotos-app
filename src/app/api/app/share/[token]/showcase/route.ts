import { resolveShowcase } from "@/app-ext/showcase";
import { ancestry } from "@/lib/events";
import { handle } from "@/lib/http";
import { assertInScope, requireAccess, resolveLink } from "@/lib/share";

/**
 * Guest page header for a share link. Public for the link's own event (the host
 * picked these photos to be seen before the PIN). `?e=` for a sub-event needs the PIN.
 */
export const GET = handle(async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  const { token } = await ctx.params;
  const e = new URL(req.url).searchParams.get("e");
  let eventId: string;
  if (e) {
    const link = await requireAccess(token);
    assertInScope(link.scope, e);
    eventId = e;
  } else {
    eventId = (await resolveLink(token)).event.id;
  }
  return Response.json(await resolveShowcase(await ancestry(eventId)), {
    headers: { "cache-control": "private, max-age=60" },
  });
});
