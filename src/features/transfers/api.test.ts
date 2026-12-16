/** @jest-environment node */
import type { Cents } from "@/domain/money/money.types";
import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { getTransferStatus, sendTransfer } from "./api";
import type { TransferDto } from "./contracts";

const fetchMock = jest.fn<typeof fetch>();
global.fetch = fetchMock;
afterEach(() => {
  fetchMock.mockReset();
});

const KEY = "0b5c1f7e-4d2a-4c3b-9e8f-1a2b3c4d5e6f";
const TRANSFER: TransferDto = {
  idempotencyKey: KEY,
  transactionId: "tx_1",
  status: "completed",
  amount: 125_050,
  recipient: { id: "ct_luis", name: "Luis", identifier: { kind: "phone", value: "5512345678" } },
  createdAt: "2026-12-16T10:00:00.000Z",
  balanceAfter: 1_123_000,
};

describe("transfers api", () => {
  it("sends the amount and contact in the body and the key in the header", async () => {
    fetchMock.mockResolvedValue(Response.json(TRANSFER, { status: 201 }));
    const result = await sendTransfer({ key: KEY, contactId: "ct_luis", amount: 125_050 as Cents });
    expect(result).toEqual({ ok: true, value: TRANSFER });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/transfers");
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe(JSON.stringify({ contactId: "ct_luis", amount: 125_050 }));
    expect(init?.headers).toMatchObject({ "Idempotency-Key": KEY });
  });

  it("asks for the status by key", async () => {
    fetchMock.mockResolvedValue(Response.json(TRANSFER));
    const result = await getTransferStatus(KEY);
    expect(result.ok).toBe(true);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`/api/transfers/${KEY}`);
  });
});
