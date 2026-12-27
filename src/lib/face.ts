import { env } from "./env";
import { fail } from "./http";

export type DetectedFace = { embedding: number[]; bbox: number[]; score: number };

/** Sends an image to the face service; returns faces largest first. Nothing is stored. */
export async function embedImage(file: Blob): Promise<DetectedFace[]> {
  const form = new FormData();
  form.append("file", file, "selfie");
  const headers: Record<string, string> = {};
  if (env().FACE_SERVICE_TOKEN) headers.authorization = `Bearer ${env().FACE_SERVICE_TOKEN}`;
  const res = await fetch(`${env().FACE_SERVICE_URL}/embed`, { method: "POST", body: form, headers }).catch(
    () => fail(503, "Face search is unavailable right now"),
  );
  if (res.status === 400) fail(400, "That file is not a readable image");
  if (!res.ok) fail(503, "Face search is unavailable right now");
  return ((await res.json()) as { faces: DetectedFace[] }).faces;
}
