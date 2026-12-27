import { freeStorageBytes, usedBytes } from "@/app-ext/quota";
import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/http";

export const GET = handle(async () => {
  const user = await requireUser();
  return Response.json({ used: await usedBytes(user.id), limit: freeStorageBytes() });
});
