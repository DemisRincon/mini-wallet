/** @jest-environment node */
import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

const cookieJar = new Map<string, string>();
jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined),
  }),
}));
// During a request io() resolves at once (Next docs: functions/io).
jest.mock("next/cache", () => ({ cacheLife: () => {}, io: async () => {} }));

import { parseUserId } from "@/domain/shared/ids";
import { createSessionToken, SESSION_COOKIE } from "@/server/auth/session-token";
import { resetDb } from "@/server/db/mock-db";
import type * as Dal from "./dal";

// Loaded after the mocks above: with explicit @jest/globals imports, jest.mock is
// not hoisted above static imports, so modules that use next/headers come in here.
let dal: typeof Dal;
let sessionSecret: () => string;
beforeAll(async () => {
  dal = await import("./dal");
  ({ sessionSecret } = await import("@/server/auth/session"));
});

async function signIn(rawUserId: string) {
  const userId = parseUserId(rawUserId);
  if (!userId.ok) throw new Error("fixture");
  const { token } = await createSessionToken(userId.value, {
    now: new Date(),
    secret: sessionSecret(),
  });
  cookieJar.set(SESSION_COOKIE, token);
}

/** `redirect()` throws a special error; this reads where it was going. */
async function redirectOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (error) {
    const digest = (error as { digest?: string }).digest ?? "";
    return digest.split(";")[2];
  }
}

beforeEach(() => {
  cookieJar.clear();
  resetDb();
});

describe("data access layer", () => {
  it("verifySession returns the user of a valid session", async () => {
    await signIn("usr_demo");
    expect(await dal.verifySession()).toEqual({ userId: "usr_demo" });
  });

  it.each([
    ["no cookie", null],
    ["a tampered cookie", "usr_demo.9999999999999.forged"],
  ])("verifySession redirects to /login with %s", async (_, value) => {
    if (value) cookieJar.set(SESSION_COOKIE, value);
    expect(await redirectOf(dal.verifySession())).toBe("/login");
  });

  it("getCurrentUser returns only what the shell needs", async () => {
    await signIn("usr_demo");
    expect(await dal.getCurrentUser()).toEqual({
      name: "Ana López",
      identifier: { kind: "email", value: "demo@wallet.test" },
    });
  });

  it("getCurrentUser redirects when the account behind the session is gone", async () => {
    await signIn("usr_gone");
    expect(await redirectOf(dal.getCurrentUser())).toBe("/login");
  });
});
