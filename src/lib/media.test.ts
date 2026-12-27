import { beforeAll, describe, expect, it } from "vitest";
import { mediaUrl, verifyMedia } from "./media";

beforeAll(() => {
  Object.assign(process.env, {
    DATABASE_URL: "postgres://x",
    SESSION_SECRET: "s".repeat(32),
    S3_ENDPOINT: "http://localhost:9000",
    S3_BUCKET: "b",
    S3_ACCESS_KEY_ID: "k",
    S3_SECRET_ACCESS_KEY: "k",
  });
});

const parse = (url: string) => {
  const u = new URL(url, "http://x");
  return { exp: Number(u.searchParams.get("exp")), sig: u.searchParams.get("sig")! };
};

describe("media urls", () => {
  it("verifies its own signature", () => {
    const { exp, sig } = parse(mediaUrl("p1", "thumb"));
    expect(verifyMedia("p1", "thumb", exp, sig)).toBe(true);
  });

  it("is bound to the photo and the variant", () => {
    const { exp, sig } = parse(mediaUrl("p1", "thumb"));
    expect(verifyMedia("p2", "thumb", exp, sig)).toBe(false);
    expect(verifyMedia("p1", "original", exp, sig)).toBe(false);
  });

  it("expires", () => {
    const { exp, sig } = parse(mediaUrl("p1", "thumb", -10));
    expect(verifyMedia("p1", "thumb", exp, sig)).toBe(false);
  });
});
