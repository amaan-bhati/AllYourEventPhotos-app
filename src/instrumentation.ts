/** Runs once per server start: applies DB migrations unless MIGRATE_ON_START=false, then starts app jobs. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  if (process.env.MIGRATE_ON_START !== "false") {
    const { runMigrations } = await import("./db/migrate");
    await runMigrations(process.env.DATABASE_URL);
    console.log("database migrations applied");
  }
  const { startAppJobs } = await import("./app-ext/jobs");
  startAppJobs();
}
