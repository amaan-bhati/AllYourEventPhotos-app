import { createHash } from "node:crypto";
import { PassThrough, Readable } from "node:stream";

const IMAGE_EXT = ["jpg", "jpeg", "png", "heic", "heif", "webp", "gif", "avif", "tif", "tiff"];
const VIDEO_EXT = ["mp4", "mov", "m4v", "webm", "3gp", "avi", "mkv"];

const MIME: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", heic: "image/heic", heif: "image/heif",
  webp: "image/webp", gif: "image/gif", avif: "image/avif", tif: "image/tiff", tiff: "image/tiff",
  mp4: "video/mp4", mov: "video/quicktime", m4v: "video/x-m4v", webm: "video/webm",
  "3gp": "video/3gpp", avi: "video/x-msvideo", mkv: "video/x-matroska",
};

export const extOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

/** Image or video, from the extension; browsers often send no type for HEIC. */
export function classify(name: string): { kind: "image" | "video"; mime: string; ext: string } | null {
  const ext = extOf(name);
  if (IMAGE_EXT.includes(ext)) return { kind: "image", mime: MIME[ext], ext };
  if (VIDEO_EXT.includes(ext)) return { kind: "video", mime: MIME[ext], ext };
  return null;
}

/** Streams the body through, counting bytes and hashing as it goes. */
export function hashingStream(body: ReadableStream<Uint8Array>, maxBytes: number) {
  const hash = createHash("sha256");
  let size = 0;
  const out = new PassThrough();
  const src = Readable.fromWeb(body as import("node:stream/web").ReadableStream<Uint8Array>);
  src.on("data", (chunk: Buffer) => {
    size += chunk.length;
    if (size > maxBytes) {
      src.destroy();
      out.destroy(new Error("too_large"));
      return;
    }
    hash.update(chunk);
  });
  src.on("error", (err) => out.destroy(err));
  src.pipe(out);
  return { stream: out, result: () => ({ size, sha256: hash.digest("hex") }) };
}
