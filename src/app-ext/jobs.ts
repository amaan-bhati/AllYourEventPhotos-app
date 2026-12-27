import { purgeExpired, ttlDays } from "./expiry";

const HOUR = 3_600_000;
const g = globalThis as unknown as { appJobs?: boolean };

/** Background jobs for the hosted app. Started once per server from instrumentation. */
export function startAppJobs(): void {
  if (g.appJobs || ttlDays() <= 0) return;
  g.appJobs = true;
  const run = () =>
    purgeExpired()
      .then((n) => n && console.log(`deleted ${n} expired events`))
      .catch((err) => console.error("expiry purge failed", err));
  setTimeout(run, 60_000);
  setInterval(run, HOUR);
}
