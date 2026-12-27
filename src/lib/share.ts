import { eq, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { events, type Event } from "@/db/schema";
import { sha256, sign, verify } from "./crypto";
import { env } from "./env";
import { ancestry, effectivePinHash, isPublished, subtreeIds } from "./events";
import { fail } from "./http";

export type Level = "match" | "full";
const ACCESS_DAYS = 30;

export type Link = { event: Event; level: Level; pinHash: string; cookieName: string; tokenId: string };

/** Event + access level for a share token, or 404 if unknown or unpublished. */
export async function resolveLink(token: string): Promise<Link> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) fail(404, "Link not found");
  const [event] = await db()
    .select()
    .from(events)
    .where(or(eq(events.matchToken, token), eq(events.fullToken, token)));
  if (!event) fail(404, "Link not found");
  const chain = await ancestry(event.id);
  if (!isPublished(chain)) fail(404, "This event is not published yet");
  const pinHash = effectivePinHash(chain) ?? fail(500, "Event has no PIN");
  const tokenId = sha256(token).slice(0, 16);
  return {
    event,
    level: event.fullToken === token ? "full" : "match",
    pinHash,
    tokenId,
    cookieName: `ayep_link_${tokenId}`,
  };
}

type Access = { k: string; exp: number };

export async function grantAccess(link: Link): Promise<void> {
  const exp = Date.now() + ACCESS_DAYS * 86_400_000;
  (await cookies()).set(link.cookieName, sign<Access>(env().SESSION_SECRET, { k: link.tokenId, exp }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(exp),
  });
}

export async function hasAccess(link: Link): Promise<boolean> {
  const value = (await cookies()).get(link.cookieName)?.value;
  const access = verify<Access>(env().SESSION_SECRET, value);
  return !!access && access.k === link.tokenId && access.exp > Date.now();
}

/** Link + every event id the link covers. 401 until the PIN was entered. */
export async function requireAccess(token: string) {
  const link = await resolveLink(token);
  if (!(await hasAccess(link))) fail(401, "PIN required");
  return { ...link, scope: await subtreeIds(link.event.id) };
}

/** 404 unless `eventId` is the link's event or below it. */
export function assertInScope(scope: string[], eventId: string): void {
  if (!scope.includes(eventId)) fail(404, "Not found");
}
