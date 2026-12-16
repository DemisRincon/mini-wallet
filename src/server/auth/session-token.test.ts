/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { parseUserId } from "@/domain/shared/ids";
import type { UserId } from "@/domain/shared/ids.types";
import { createSessionToken, readSessionToken, SESSION_TTL_MS } from "./session-token";

const SECRET = "test-secret-test-secret-test-secret!";
const NOW = new Date("2026-12-16T12:00:00.000Z");
const later = (ms: number) => new Date(NOW.getTime() + ms);
const parsed = parseUserId("usr_demo");
if (!parsed.ok) throw new Error("fixture");
const USER: UserId = parsed.value;

describe("session token", () => {
  it("round-trips the user while it has not expired", async () => {
    const { token, expiresAt } = await createSessionToken(USER, { now: NOW, secret: SECRET });

    expect(expiresAt).toEqual(later(SESSION_TTL_MS));
    expect(await readSessionToken(token, { now: later(SESSION_TTL_MS - 1), secret: SECRET })).toBe(
      USER,
    );
  });

  it("expires after its lifetime", async () => {
    const { token } = await createSessionToken(USER, { now: NOW, secret: SECRET, ttlMs: 1_000 });
    expect(await readSessionToken(token, { now: later(1_000), secret: SECRET })).toBeNull();
  });

  it("rejects a token signed with another key", async () => {
    const { token } = await createSessionToken(USER, { now: NOW, secret: SECRET });
    expect(await readSessionToken(token, { now: NOW, secret: `${SECRET}x` })).toBeNull();
  });

  it("rejects a token whose user or expiry was changed", async () => {
    const { token } = await createSessionToken(USER, { now: NOW, secret: SECRET });
    const [, expiresAt, signature] = token.split(".");

    expect(
      await readSessionToken(`usr_luis.${expiresAt}.${signature}`, { now: NOW, secret: SECRET }),
    ).toBeNull();
    expect(
      await readSessionToken(`usr_demo.9999999999999.${signature}`, { now: NOW, secret: SECRET }),
    ).toBeNull();
  });

  it.each([
    undefined,
    "",
    "garbage",
    "a.b",
    "usr_demo.123.sig.extra",
    "bad id.1.abc",
    "usr_demo.soon.abc",
    "usr_demo.1.***",
  ])("rejects the malformed token %p", async (token) => {
    expect(await readSessionToken(token, { now: NOW, secret: SECRET })).toBeNull();
  });
});
