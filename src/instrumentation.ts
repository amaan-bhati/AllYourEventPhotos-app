/** Runs once per server start: applies DB migrations unless MIGRATE_ON_START=false. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.MIGRATE_ON_START === "false") return;
  if (!process.env.DATABASE_URL) return;
  const { runMigrations } = await import("./db/migrate");
  await runMigrations(process.env.DATABASE_URL);
  console.log("database migrations applied");
}
