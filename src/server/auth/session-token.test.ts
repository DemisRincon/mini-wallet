/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { parseUserId } from "@/domain/shared/ids";
import {
  createSessionToken,
  isLive,
  nextExpiry,
  readSessionToken,
  SESSION_IDLE_MS,
  SESSION_MAX_MS,
  signSessionToken,
  verifySessionToken,
} from "./session-token";

const SECRET = "test-secret-with-enough-entropy";
const START = new Date("2026-12-16T12:00:00.000Z");
const at = (ms: number) => new Date(START.getTime() + ms);
const demo = (() => {
  const id = parseUserId("usr_demo");
  if (!id.ok) throw new Error("bad id");
  return id.value;
})();

describe("session token", () => {
  it("round-trips user, session id and times while it is live", async () => {
    const { token, claims } = await createSessionToken(demo, { now: START, secret: SECRET });
    expect(claims).toMatchObject({
      userId: "usr_demo",
      issuedAt: START.getTime(),
      expiresAt: START.getTime() + SESSION_IDLE_MS,
    });
    expect(claims.sid).toMatch(/^[\w-]{22}$/);
    await expect(readSessionToken(token, { now: at(1000), secret: SECRET })).resolves.toEqual(
      claims,
    );
  });

  it("gives every session a different id", async () => {
    const a = await createSessionToken(demo, { now: START, secret: SECRET });
    const b = await createSessionToken(demo, { now: START, secret: SECRET });
    expect(a.claims.sid).not.toBe(b.claims.sid);
  });

  it("expires after 15 idle minutes (G4)", async () => {
    const { token } = await createSessionToken(demo, { now: START, secret: SECRET });
    await expect(
      readSessionToken(token, { now: at(SESSION_IDLE_MS - 1), secret: SECRET }),
    ).resolves.not.toBeNull();
    await expect(
      readSessionToken(token, { now: at(SESSION_IDLE_MS), secret: SECRET }),
    ).resolves.toBeNull();
  });

  it("renews the idle expiry on activity, but never past 2 hours from sign-in", () => {
    const issuedAt = START.getTime();
    expect(nextExpiry(issuedAt, issuedAt + 60_000)).toBe(issuedAt + 60_000 + SESSION_IDLE_MS);
    expect(nextExpiry(issuedAt, issuedAt + SESSION_MAX_MS - 1000)).toBe(issuedAt + SESSION_MAX_MS);
  });

  it("enforces the absolute limit even if a token claims a later idle expiry", async () => {
    const { claims } = await createSessionToken(demo, { now: START, secret: SECRET });
    const stretched = { ...claims, expiresAt: claims.issuedAt + 10 * SESSION_MAX_MS };
    const token = await signSessionToken(stretched, SECRET);
    await expect(
      readSessionToken(token, { now: at(SESSION_MAX_MS), secret: SECRET }),
    ).resolves.toBeNull();
  });

  it("does not trust a token issued in the future", async () => {
    const { claims } = await createSessionToken(demo, { now: at(60_000), secret: SECRET });
    expect(isLive(claims, START)).toBe(false);
  });

  it("still verifies an expired token, so the app can say the session ended", async () => {
    const { token, claims } = await createSessionToken(demo, { now: START, secret: SECRET });
    await expect(verifySessionToken(token, SECRET)).resolves.toEqual(claims);
    expect(isLive(claims, at(SESSION_IDLE_MS))).toBe(false);
  });

  it("rejects a token signed with another key", async () => {
    const { token } = await createSessionToken(demo, { now: START, secret: SECRET });
    await expect(verifySessionToken(token, "another-secret")).resolves.toBeNull();
  });

  it.each([
    ["user", (p: string[]) => ["usr_luis", ...p.slice(1)]],
    ["session id", (p: string[]) => [p[0], "A".repeat(22), ...p.slice(2)]],
    ["issue time", (p: string[]) => [p[0], p[1], String(Number(p[2]) + 1), ...p.slice(3)]],
    ["expiry", (p: string[]) => [...p.slice(0, 3), String(Number(p[3]) + 3_600_000), p[4]]],
  ])("rejects a token whose %s was changed", async (_, tamper) => {
    const { token } = await createSessionToken(demo, { now: START, secret: SECRET });
    const forged = tamper(token.split(".")).join(".");
    await expect(verifySessionToken(forged, SECRET)).resolves.toBeNull();
  });

  it.each([
    undefined,
    "",
    "usr_demo",
    "usr_demo.sid.1.2",
    "usr_demo.short.1.2.sig",
    "usr_demo.AAAAAAAAAAAAAAAAAAAAAA.x.2.sig",
    "usr_demo.AAAAAAAAAAAAAAAAAAAAAA.1.2.not base64!",
    "a.b.c.d.e.f",
    "bad id.AAAAAAAAAAAAAAAAAAAAAA.1.2.sig",
    // Base64 of length 4n+1 is not decodable: atob throws (G11 review).
    "usr_demo.AAAAAAAAAAAAAAAAAAAAAA.1.2.abcde",
  ])("rejects the malformed token %p without throwing", async (token) => {
    await expect(verifySessionToken(token, SECRET)).resolves.toBeNull();
  });
});
