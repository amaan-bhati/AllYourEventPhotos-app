import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  vector,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/** Event admins. Guests never get an account. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

/** Admin sessions. `id` is the SHA-256 of the cookie token, never the token itself. */
export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/**
 * An event or a sub-event (parentId set). Each one has two share links:
 * - matchToken: guests see only photos they appear in
 * - fullToken: guests browse everything and can also search
 * A sub-event without its own PIN uses the nearest ancestor's PIN.
 */
export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references((): AnyPgColumn => events.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    eventDate: date("event_date"),
    pinHash: text("pin_hash"),
    matchToken: text("match_token").notNull().unique(),
    fullToken: text("full_token").notNull().unique(),
    published: boolean("published").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("events_owner_idx").on(t.ownerId), index("events_parent_idx").on(t.parentId)],
);

export const PHOTO_STATUS = ["uploading", "pending", "processing", "ready", "failed"] as const;
export type PhotoStatus = (typeof PHOTO_STATUS)[number];

/** A photo or video. Originals stay untouched; the worker writes thumb and preview copies. */
export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["image", "video"] }).notNull(),
    originalName: text("original_name").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
    sha256: text("sha256"),
    storageKey: text("storage_key").notNull(),
    thumbKey: text("thumb_key"),
    previewKey: text("preview_key"),
    width: integer("width"),
    height: integer("height"),
    takenAt: timestamp("taken_at", { withTimezone: true }),
    status: text("status", { enum: PHOTO_STATUS }).notNull().default("uploading"),
    faceCount: integer("face_count").notNull().default(0),
    attempts: integer("attempts").notNull().default(0),
    error: text("error"),
    createdAt: createdAt(),
    processedAt: timestamp("processed_at", { withTimezone: true }),
  },
  (t) => [
    index("photos_event_idx").on(t.eventId, t.takenAt),
    index("photos_status_idx").on(t.status),
    uniqueIndex("photos_event_sha_idx")
      .on(t.eventId, t.sha256)
      .where(sql`${t.sha256} is not null`),
  ],
);

/**
 * One row per detected face. Embeddings are L2-normalised ArcFace vectors.
 * Searches are always scoped to one event, so an exact scan via faces_event_idx
 * beats an approximate HNSW index for accuracy at this size.
 */
export const faces = pgTable(
  "faces",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    photoId: uuid("photo_id")
      .notNull()
      .references(() => photos.id, { onDelete: "cascade" }),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    embedding: vector("embedding", { dimensions: 512 }).notNull(),
    bbox: jsonb("bbox").$type<[number, number, number, number]>().notNull(),
    score: real("score").notNull(),
  },
  (t) => [
    index("faces_event_idx").on(t.eventId),
    index("faces_photo_idx").on(t.photoId),
  ],
);

/** Failed tries per key (PIN entry, login), for lockout. */
export const attempts = pgTable("attempts", {
  key: text("key").primaryKey(),
  failures: integer("failures").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Photo = typeof photos.$inferSelect;
