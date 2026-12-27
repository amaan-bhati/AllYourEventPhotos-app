import { describe, expect, it } from "vitest";
import { randomToken, sign, verify } from "./crypto";

const secret = "x".repeat(32);

describe("sign/verify", () => {
  it("round-trips a payload", () => {
    const token = sign(secret, { eventId: "e1", level: "full" });
    expect(verify(secret, token)).toEqual({ eventId: "e1", level: "full" });
  });

  it("rejects a tampered payload", () => {
    const token = sign(secret, { level: "match" });
    const forged = Buffer.from(JSON.stringify({ level: "full" })).toString("base64url");
    expect(verify(secret, `${forged}.${token.split(".")[1]}`)).toBeNull();
  });

  it("rejects a different secret and junk", () => {
    expect(verify("y".repeat(32), sign(secret, 1))).toBeNull();
    expect(verify(secret, "nope")).toBeNull();
    expect(verify(secret, undefined)).toBeNull();
  });
});

describe("randomToken", () => {
  it("is url-safe and unique", () => {
    const a = randomToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{32}$/);
    expect(randomToken()).not.toBe(a);
  });
});
