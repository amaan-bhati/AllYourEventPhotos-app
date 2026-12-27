/**
 * Marketing site settings. With SITE_ONLY=1 the deploy serves only the public
 * pages (no database, storage or face service needed): src/proxy.ts sends app
 * routes back home and every call to action points at early access instead.
 */
export const siteOnly = () => process.env.SITE_ONLY === "1";

/** Public origin for canonical URLs, the sitemap and share images. */
export function siteUrl(): string {
  const url =
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    process.env.APP_URL ||
    "http://localhost:3000";
  return url.replace(/\/$/, "");
}

/** Main call to action: sign up when the app is live, otherwise early access. */
export function primaryCta(): { href: string; label: string; external: boolean } {
  if (!siteOnly()) return { href: "/signup", label: "Create an event", external: false };
  const waitlist = process.env.WAITLIST_URL;
  const email = process.env.CONTACT_EMAIL;
  if (waitlist) return { href: waitlist, label: "Get early access", external: true };
  if (email) return { href: `mailto:${email}?subject=Early%20access`, label: "Get early access", external: true };
  return { href: "/docs/getting-started", label: "See how it works", external: false };
}

/** How people reach us: the contact email when set, otherwise GitHub issues. */
export function contact(): { href: string; label: string } {
  const email = process.env.CONTACT_EMAIL;
  if (email) return { href: `mailto:${email}`, label: email };
  return { href: "https://github.com/amaan-bhati/AllYourEventPhotos-app/issues", label: "GitHub issues" };
}
