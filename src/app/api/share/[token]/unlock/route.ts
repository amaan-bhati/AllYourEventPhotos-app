import { z } from "zod";
import { verifyPin } from "@/lib/events";
import { clientIp, fail, handle, parseJson } from "@/lib/http";
import { assertNotLocked, clearFailures, recordFailure } from "@/lib/ratelimit";
import { grantAccess, resolveLink } from "@/lib/share";

const Body = z.object({ pin: z.string().regex(/^\d{4}$/, "PIN is 4 digits") });

/** Checks the PIN; on success sets a 30 day access cookie for this link. */
export const POST = handle(async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  const { token } = await ctx.params;
  const link = await resolveLink(token);
  const { pin } = await parseJson(req, Body);
  const key = `pin:${clientIp(req)}:${link.event.id}`;
  await assertNotLocked(key);
  if (!(await verifyPin(pin, link.pinHash))) {
    await recordFailure(key);
    fail(401, "Wrong PIN");
  }
  await clearFailures(key);
  await grantAccess(link);
  return Response.json({ level: link.level });
});
