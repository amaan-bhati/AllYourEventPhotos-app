import { z } from "zod";

const schema = z.object({
  APP_URL: z.url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  S3_ENDPOINT: z.url(),
  S3_PUBLIC_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default("us-east-1"),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_FORCE_PATH_STYLE: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
  FACE_SERVICE_URL: z.url().default("http://localhost:8000"),
  FACE_SERVICE_TOKEN: z.string().optional(),
  ALLOW_SIGNUP: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
  MAX_UPLOAD_MB: z.coerce.number().int().positive().default(1024),
  MATCH_THRESHOLD: z.coerce.number().min(0).max(1).default(0.4),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/** Parsed lazily so `next build` works without runtime secrets. */
export function env(): Env {
  if (!cached) cached = schema.parse(process.env);
  return cached;
}
