/** @jest-environment node */
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { IDEMPOTENCY_HEADER, SCENARIO_HEADER } from "@/features/transfers/contracts";
import { resetDb } from "@/server/db/mock-db";
import { call, sessionFor } from "@/test/api";
import * as contactsRoute from "./contacts/route";
import * as transfersRoute from "./transfers/route";

const KEY = "3b241101-e2bb-4255-8caf-4136c566a962";

/** What the audit log wrote during the test (ADR-022, G8). */
let lines: string[];
beforeEach(() => {
  resetDb(new Date("2026-12-15T18:00:00.000Z"));
  lines = [];
  jest.spyOn(console, "info").mockImplementation((line: unknown) => {
    lines.push(String(line));
  });
});
afterEach(() => {
  jest.restoreAllMocks();
});

const entries = () =>
  lines.map((line) => (JSON.parse(line) as { audit: Record<string, unknown> }).audit);

async function transfer(amount: number, key = KEY) {
  return call(transfersRoute.POST, "/api/transfers", {
    method: "POST",
    cookie: await sessionFor("usr_demo"),
    body: { contactId: "ct_demo_1", amount },
    headers: { [IDEMPOTENCY_HEADER]: key, [SCENARIO_HEADER]: "success" },
  });
}

async function addContact(identifier: string, name: string) {
  return call(contactsRoute.POST, "/api/contacts", {
    method: "POST",
    cookie: await sessionFor("usr_empty"),
    body: { identifier, name },
  });
}

describe("audit log of the API (G8)", () => {
  it("records a completed transfer with the response's request id", async () => {
    const response = await transfer(25_000);
    expect(entries()).toEqual([
      expect.objectContaining({
        type: "transfer.completed",
        userId: "usr_demo",
        transferId: expect.stringMatching(/^tr_/),
        amount: 25_000,
        replayed: false,
        late: false,
        requestId: response.headers.get("x-request-id"),
      }),
    ]);
  });

  it("records a replay as such, so a repeated key is visible", async () => {
    await transfer(25_000);
    await transfer(25_000);
    expect(entries().map((entry) => entry.replayed)).toEqual([false, true]);
  });

  it("records a rejected transfer with its problem code", async () => {
    await transfer(999_999_999);
    expect(entries()).toEqual([
      expect.objectContaining({
        type: "transfer.failed",
        userId: "usr_demo",
        amount: 999_999_999,
        code: "BUSINESS_RULE",
      }),
    ]);
  });

  it("records added and rejected contacts by id, never by name or identifier", async () => {
    // Diego is a registered account, and not yet a contact of the empty account.
    await addContact("55 5678 9012", "Diego");
    await addContact("55 5678 9012", "Diego");
    expect(entries()).toEqual([
      expect.objectContaining({ type: "contact.added", contactId: expect.any(String) }),
      expect.objectContaining({ type: "contact.rejected", code: "CONTACT_EXISTS" }),
    ]);
    expect(lines.join("\n")).not.toMatch(/Diego|5678/);
  });

  it("records a rate-limited user, naming the limit", async () => {
    for (let i = 0; i < 21; i++) await addContact(`55 0000 00${String(i).padStart(2, "0")}`, "X");
    expect(entries().at(-1)).toMatchObject({
      type: "rate_limited",
      userId: "usr_empty",
      limit: "contactsPerUser",
    });
  });

  it("never writes a recipient's name, identifier, or a session token", async () => {
    await transfer(25_000);
    await transfer(999_999_999, "7c9e6679-7425-40de-944b-e07fc1f90ae7");
    const text = lines.join("\n");
    expect(text).not.toMatch(/Luis|Pérez|@wallet\.test|mw_session|\d{2} \d{4} \d{4}/);
  });
});
