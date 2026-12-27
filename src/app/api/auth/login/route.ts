import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, verifyPassword } from "@/lib/auth";
import { clientIp, fail, handle, parseJson } from "@/lib/http";
import { assertNotLocked, clearFailures, recordFailure } from "@/lib/ratelimit";

const Body = z.object({
  email: z.email().transform((e) => e.toLowerCase()),
  password: z.string().min(1),
});

export const POST = handle(async (req: Request) => {
  const { email, password } = await parseJson(req, Body);
  const key = `login:${clientIp(req)}:${email}`;
  await assertNotLocked(key);
  const [user] = await db().select().from(users).where(eq(users.email, email));
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    await recordFailure(key);
    fail(401, "Wrong email or password");
  }
  await clearFailures(key);
  await createSession(user.id);
  return Response.json({ ok: true });
});
