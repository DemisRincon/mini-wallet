/** @jest-environment node */
import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

let sessionUser = "usr_demo";
jest.mock("@/server/dal", () => ({
  SESSION_ENDED_URL: "/login?reason=expired",
  verifySession: async () => ({ userId: sessionUser }),
}));

import { parseContactId, parseIdempotencyKey, parseUserId } from "@/domain/shared/ids";
import { toCents } from "@/domain/money/money";
import { getServices } from "@/server/container";
import { resetDb } from "@/server/db/mock-db";
import { alwaysSucceed } from "@/server/mock/scenarios";
import type * as Queries from "./receipt";

// Loaded after the mock: jest.mock is not hoisted above static imports here.
let queries: typeof Queries;
beforeAll(async () => {
  queries = await import("./receipt");
});
beforeEach(() => {
  resetDb();
  sessionUser = "usr_demo";
});

async function sendOne() {
  const ids = [
    parseUserId("usr_demo"),
    parseContactId("ct_demo_1"),
    parseIdempotencyKey("00000000-0000-4000-8000-000000000001"),
    toCents(25_000),
  ] as const;
  const [senderId, contactId, key, amount] = ids;
  if (!senderId.ok || !contactId.ok || !key.ok || !amount.ok) throw new Error("bad fixture");
  const sent = await getServices({ pickScenario: alwaysSucceed }).transfers.send({
    senderId: senderId.value,
    contactId: contactId.value,
    key: key.value,
    amount: amount.value,
  });
  if (!sent.ok) throw new Error("send failed");
  return sent.value.record;
}

describe("getTransferReceipt", () => {
  it("returns the receipt without the idempotency key or the contact's account", async () => {
    const record = await sendOne();
    const receipt = await queries.getTransferReceipt(record.transactionId);
    expect(receipt).toMatchObject({
      transactionId: record.transactionId,
      status: "completed",
      amount: 25_000,
      balanceAfter: 1_223_050,
    });
    expect(Object.keys(receipt ?? {}).sort()).toEqual([
      "amount",
      "balanceAfter",
      "createdAt",
      "recipient",
      "status",
      "transactionId",
    ]);
    expect(Object.keys(receipt?.recipient ?? {}).sort()).toEqual(["id", "identifier", "name"]);
  });

  it("gives the same null for a malformed, unknown or someone else's folio", async () => {
    const record = await sendOne();
    expect(await queries.getTransferReceipt("../../etc")).toBeNull();
    expect(await queries.getTransferReceipt("tr_doesnotexist")).toBeNull();
    sessionUser = "usr_luis";
    expect(await queries.getTransferReceipt(record.transactionId)).toBeNull();
  });
});
