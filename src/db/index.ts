import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

type DB = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as { db?: DB };

/** One pool per process; reused across dev hot reloads. */
export function db(): DB {
  if (!globalForDb.db) {
    const client = postgres(env().DATABASE_URL, { max: 10 });
    globalForDb.db = drizzle(client, { schema });
  }
  return globalForDb.db;
}
