import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { events } from "@/db/schema";
import { ancestry } from "@/lib/events";
import { handle } from "@/lib/http";
import { hasAccess, resolveLink } from "@/lib/share";

type Ctx = { params: Promise<{ token: string }> };

/**
 * What a share link opens. Before the PIN: name + locked. After: access level,
 * and for full links the folder at `?e=` (defaults to the link's own event).
 */
export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { token } = await ctx.params;
  const link = await resolveLink(token);
  const base = { name: link.event.name, level: link.level };
  if (!(await hasAccess(link))) return Response.json({ ...base, locked: true });

  const requested = new URL(req.url).searchParams.get("e") ?? link.event.id;
  const chain = await ancestry(requested);
  const inScope = chain.some((e) => e.id === link.event.id);
  const current = inScope ? chain[0] : link.event;
  const pathFromLink = inScope ? chain.slice(0, chain.findIndex((e) => e.id === link.event.id) + 1) : [link.event];
  const children =
    link.level === "full"
      ? await db()
          .select({ id: events.id, name: events.name, eventDate: events.eventDate })
          .from(events)
          .where(eq(events.parentId, current.id))
          .orderBy(asc(events.createdAt))
      : [];
  return Response.json({
    ...base,
    locked: false,
    current: { id: current.id, name: current.name, description: current.description, eventDate: current.eventDate },
    breadcrumb: pathFromLink.reverse().map((e) => ({ id: e.id, name: e.name })),
    children,
  });
});
