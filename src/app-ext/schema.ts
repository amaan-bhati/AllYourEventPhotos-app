import { sql } from "drizzle-orm";
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { events, photos } from "@/db/schema";

/**
 * The guest-facing page of an event: headline, cover and up to 8 showcase photos.
 * Shown before the PIN, so only photos the host picked ever appear here.
 */
export const eventShowcase = pgTable("event_showcase", {
  eventId: uuid("event_id")
    .primaryKey()
    .references(() => events.id, { onDelete: "cascade" }),
  headline: text("headline"),
  coverPhotoId: uuid("cover_photo_id").references(() => photos.id, { onDelete: "set null" }),
  photoIds: uuid("photo_ids")
    .array()
    .notNull()
    .default(sql`'{}'::uuid[]`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
