import {
  CreateBucketCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadBucketCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Readable } from "node:stream";
import { env } from "./env";

const g = globalThis as unknown as { s3?: S3Client; s3Public?: S3Client; bucketReady?: Promise<void> };

function client(endpoint: string): S3Client {
  const e = env();
  return new S3Client({
    endpoint,
    region: e.S3_REGION,
    forcePathStyle: e.S3_FORCE_PATH_STYLE,
    credentials: { accessKeyId: e.S3_ACCESS_KEY_ID, secretAccessKey: e.S3_SECRET_ACCESS_KEY },
    // Newer SDKs add CRC checksums by default; many S3-compatible servers reject or stall on them.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

/** Server-side client (may use an internal hostname, e.g. inside Docker). */
const s3 = () => (g.s3 ??= client(env().S3_ENDPOINT));
/** Signs URLs the browser opens, so it must use a host the browser can reach. */
const s3Public = () => (g.s3Public ??= client(env().S3_PUBLIC_ENDPOINT || env().S3_ENDPOINT));

export const objectKey = (eventId: string, photoId: string, file: string) =>
  `events/${eventId}/${photoId}/${file}`;

/** Creates the bucket on first use if it does not exist. */
export function ensureBucket(): Promise<void> {
  g.bucketReady ??= (async () => {
    const Bucket = env().S3_BUCKET;
    try {
      await s3().send(new HeadBucketCommand({ Bucket }));
    } catch {
      await s3().send(new CreateBucketCommand({ Bucket }));
    }
  })().catch((err) => {
    g.bucketReady = undefined;
    throw err;
  });
  return g.bucketReady;
}

export async function putStream(key: string, body: Readable, contentType: string): Promise<void> {
  await ensureBucket();
  await new Upload({
    client: s3(),
    params: { Bucket: env().S3_BUCKET, Key: key, Body: body, ContentType: contentType },
  }).done();
}

export async function getStream(key: string): Promise<ReadableStream> {
  const res = await s3().send(new GetObjectCommand({ Bucket: env().S3_BUCKET, Key: key }));
  return res.Body!.transformToWebStream();
}

/** Short-lived GET URL. `downloadName` forces a download with that file name. */
export function presignGet(key: string, downloadName?: string, seconds = 600): Promise<string> {
  return getSignedUrl(
    s3Public(),
    new GetObjectCommand({
      Bucket: env().S3_BUCKET,
      Key: key,
      ResponseContentDisposition: downloadName
        ? `attachment; filename="${downloadName.replace(/["\\\r\n]/g, "_")}"`
        : undefined,
    }),
    { expiresIn: seconds },
  );
}

export async function deleteObjects(keys: string[]): Promise<void> {
  for (let i = 0; i < keys.length; i += 1000) {
    const chunk = keys.slice(i, i + 1000);
    await s3()
      .send(
        new DeleteObjectsCommand({
          Bucket: env().S3_BUCKET,
          Delete: { Objects: chunk.map((Key) => ({ Key })), Quiet: true },
        }),
      )
      .catch((err) => console.error("delete objects failed", err));
  }
}
