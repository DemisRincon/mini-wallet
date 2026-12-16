/** @jest-environment node */
import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

let sessionUser = "usr_demo";
jest.mock("@/server/dal", () => ({
  SESSION_ENDED_URL: "/login?reason=expired",
  verifySession: async () => ({ userId: sessionUser }),
}));

import { resetDb } from "@/server/db/mock-db";
import type * as Queries from "./wallet";

// Loaded after the mock: jest.mock is not hoisted above static imports here.
let queries: typeof Queries;
beforeAll(async () => {
  queries = await import("./wallet");
});
beforeEach(() => {
  resetDb();
  sessionUser = "usr_demo";
});

/** `redirect()` throws an error whose digest carries the target. */
async function redirectTarget(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
  } catch (error) {
    return (error as { digest?: string }).digest?.split(";")[2];
  }
  return undefined;
}

describe("wallet queries for Server Components", () => {
  it("reads the signed-in person's balance", async () => {
    await expect(queries.getBalance()).resolves.toBe(1_248_050);
  });

  it("returns the latest movements, newest first, and whether there are more", async () => {
    const { items, hasMore } = await queries.getRecentTransactions();
    expect(items).toHaveLength(queries.RECENT_TRANSACTIONS);
    expect(hasMore).toBe(true);
    const times = items.map((t) => Date.parse(t.createdAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it("returns an empty history for a new account", async () => {
    sessionUser = "usr_empty";
    await expect(queries.getRecentTransactions()).resolves.toEqual({ items: [], hasMore: false });
  });

  it("throws a generic error when the wallet service is down, for the error boundary", async () => {
    sessionUser = "usr_error";
    await expect(queries.getBalance()).rejects.toThrow("WALLET_UNAVAILABLE");
    await expect(queries.getRecentTransactions()).rejects.toThrow("WALLET_UNAVAILABLE");
  });

  it("sends a session whose account no longer exists to the session-ended login", async () => {
    sessionUser = "usr_gone";
    expect(await redirectTarget(queries.getBalance())).toBe("/login?reason=expired");
    expect(await redirectTarget(queries.getRecentTransactions())).toBe("/login?reason=expired");
  });
});
