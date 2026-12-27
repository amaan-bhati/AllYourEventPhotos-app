import { hmac, safeEqual } from "./crypto";
import { env } from "./env";

export const VARIANTS = ["thumb", "preview", "original", "download"] as const;
export type Variant = (typeof VARIANTS)[number];

const DEFAULT_TTL = 6 * 3600;
const EXP_BUCKET = 3600;

const payload = (photoId: string, variant: Variant, exp: number) => `media:${photoId}:${variant}:${exp}`;

/**
 * A signed, expiring URL for one file. Whoever lists photos (admin dashboard,
 * gallery, selfie search) decides access and signs; the media route only verifies.
 */
export function mediaUrl(photoId: string, variant: Variant, ttlSeconds = DEFAULT_TTL): string {
  // Round long expiries up to the hour so the same photo gets the same URL across requests.
  // Otherwise every refresh changes every src, images reload, and the browser cache never hits.
  const raw = Math.floor(Date.now() / 1000) + ttlSeconds;
  const exp = ttlSeconds > EXP_BUCKET ? Math.ceil(raw / EXP_BUCKET) * EXP_BUCKET : raw;
  const sig = hmac(env().SESSION_SECRET, payload(photoId, variant, exp));
  return `/api/media/${photoId}/${variant}?exp=${exp}&sig=${sig}`;
}

export function verifyMedia(photoId: string, variant: Variant, exp: number, sig: string): boolean {
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  return safeEqual(sig, hmac(env().SESSION_SECRET, payload(photoId, variant, exp)));
}

/** URLs the UI needs for one photo. */
export function photoUrls(p: { id: string }) {
  return {
    thumb: mediaUrl(p.id, "thumb"),
    preview: mediaUrl(p.id, "preview"),
    download: mediaUrl(p.id, "download"),
  };
}
