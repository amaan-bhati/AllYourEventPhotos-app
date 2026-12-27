import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword } from "@/lib/auth";
import { env } from "@/lib/env";
import { fail, handle, parseJson } from "@/lib/http";

const Body = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.email("Valid email required").transform((e) => e.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export const POST = handle(async (req: Request) => {
  if (!env().ALLOW_SIGNUP) fail(403, "Sign up is disabled on this server");
  const { name, email, password } = await parseJson(req, Body);
  const [existing] = await db().select({ id: users.id }).from(users).where(eq(users.email, email));
  if (existing) fail(409, "An account with this email already exists");
  const [user] = await db()
    .insert(users)
    .values({ name, email, passwordHash: await hashPassword(password) })
    .returning({ id: users.id });
  await createSession(user.id);
  return Response.json({ ok: true }, { status: 201 });
});
