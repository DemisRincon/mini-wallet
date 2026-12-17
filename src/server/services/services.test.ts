import { beforeEach, describe, expect, it } from "@jest/globals";
import { parseIdentifier } from "@/domain/identity/identifier";
import type { Identifier } from "@/domain/identity/identifier.types";
import { toCents } from "@/domain/money/money";
import type { Cents } from "@/domain/money/money.types";
import { parseContactId, parseIdempotencyKey, parseUserId } from "@/domain/shared/ids";
import type { ContactId, IdempotencyKey, UserId } from "@/domain/shared/ids.types";
import type { Result } from "@/domain/shared/result.types";
import { seed } from "@/server/db/seed";
import type { MockDb } from "@/server/db/mock-db.types";
import type { Page } from "@/server/repositories/ports.types";
import type { Transaction } from "@/domain/transaction.types";
import { noDelay } from "@/server/mock/latency";
import { createServices, type Services } from "@/server/container";

const NOW = new Date("2026-12-15T18:00:00.000Z");
function must<T>(r: Result<T, unknown>): T {
  if (!r.ok) throw new Error("invalid fixture");
  return r.value;
}
const user = (raw: string): UserId => must(parseUserId(raw));
const contact = (raw: string): ContactId => must(parseContactId(raw));
const ident = (raw: string): Identifier => must(parseIdentifier(raw));
const cents = (n: number): Cents => must(toCents(n));
const key = (n: number): IdempotencyKey =>
  must(parseIdempotencyKey(`00000000-0000-4000-8000-${String(n).padStart(12, "0")}`));

const DEMO = user("usr_demo");
const LUIS_CONTACT = contact("ct_demo_1");

let db: MockDb;
let services: Services;
beforeEach(() => {
  db = seed(NOW);
  services = createServices({ db, delay: noDelay, now: () => NOW });
});

describe("auth", () => {
  it("finds an account by email or by phone", async () => {
    const byEmail = await services.auth.authenticate(ident("ANA.LOPEZ@wallet.test"), "Demo1234!");
    const byPhone = await services.auth.authenticate(ident("+52 55 1234 5678"), "Demo1234!");
    expect(byEmail.ok && byEmail.value.id).toBe("usr_demo");
    expect(byPhone.ok && byPhone.value.id).toBe("usr_demo");
  });

  it("simulates a failing sign-in for jorge.salas@wallet.test", async () => {
    expect(await services.auth.authenticate(ident("jorge.salas@wallet.test"), "Demo1234!")).toEqual(
      {
        ok: false,
        error: "SERVICE_UNAVAILABLE",
      },
    );
  });

  it("rejects a wrong password with the same error as an unknown account (G3)", async () => {
    expect(await services.auth.authenticate(ident("ana.lopez@wallet.test"), "demo1234!")).toEqual({
      ok: false,
      error: "INVALID_CREDENTIALS",
    });
  });

  it("checks the password before the simulated outage, so it reveals nothing", async () => {
    expect(await services.auth.authenticate(ident("jorge.salas@wallet.test"), "otra")).toEqual({
      ok: false,
      error: "INVALID_CREDENTIALS",
    });
  });

  it("rejects an identifier that has no account", async () => {
    expect(await services.auth.authenticate(ident("nadie@wallet.test"), "Demo1234!")).toEqual({
      ok: false,
      error: "INVALID_CREDENTIALS",
    });
  });
});

describe("auth: session user", () => {
  it("finds the user behind a session, or null if the account is gone", async () => {
    expect((await services.auth.findUser(DEMO))?.name).toBe("Ana López");
    expect(await services.auth.findUser(user("usr_gone"))).toBeNull();
  });
});

describe("wallet", () => {
  it("returns the user and balance", async () => {
    const summary = await services.wallet.getSummary(DEMO);
    expect(summary).toEqual({
      ok: true,
      value: { user: expect.objectContaining({ name: "Ana López" }), balance: 1_248_050 },
    });
  });

  it("fails for the account that simulates an unavailable home", async () => {
    expect(await services.wallet.getSummary(user("usr_error"))).toEqual({
      ok: false,
      error: "SERVICE_UNAVAILABLE",
    });
    expect(await services.wallet.listTransactions(user("usr_error"), { limit: 10 })).toEqual({
      ok: false,
      error: "SERVICE_UNAVAILABLE",
    });
  });

  it("paginates the history with an opaque cursor, without gaps or repeats", async () => {
    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const page: Page<Transaction> = must(
        await services.wallet.listTransactions(DEMO, { cursor, limit: 10 }),
      );
      seen.push(...page.items.map((t) => t.id));
      cursor = page.nextCursor;
      if (cursor) expect(cursor).not.toMatch(/^tr_/);
    } while (cursor);

    expect(seen).toEqual(db.transactions.get(DEMO)?.map((t) => t.id));
  });

  it("rejects a cursor it did not issue", async () => {
    expect(await services.wallet.listTransactions(DEMO, { cursor: "bogus", limit: 10 })).toEqual({
      ok: false,
      error: "INVALID_CURSOR",
    });
  });
});

describe("contacts", () => {
  it("lists the saved contacts", async () => {
    const list = await services.contacts.list(DEMO);
    expect(list.map((c) => c.name)).toEqual([
      "Luis Pérez",
      "Sofía Ramírez",
      "Diego Cruz",
      "Valeria Torres",
    ]);
  });

  it("adds a contact by the identifier of an existing account", async () => {
    const added = await services.contacts.add(user("usr_empty"), {
      identifier: ident("diego.cruz@wallet.test"),
    });
    expect(added).toEqual({
      ok: true,
      value: expect.objectContaining({ name: "Diego Cruz", userId: "usr_diego" }),
    });
    expect(await services.contacts.list(user("usr_empty"))).toHaveLength(3);
  });

  it.each([
    ["nadie@wallet.test", "RECIPIENT_NOT_FOUND"],
    ["luis.perez@wallet.test", "CONTACT_EXISTS"],
    ["55 3456 7890", "CONTACT_EXISTS"], // same account, other identifier
    ["ana.lopez@wallet.test", "SELF_CONTACT"],
  ])("rejects %s with %s", async (raw, error) => {
    expect(await services.contacts.add(DEMO, { identifier: ident(raw) })).toEqual({
      ok: false,
      error,
    });
  });
});

describe("transfers", () => {
  const send = (overrides: Partial<Parameters<Services["transfers"]["send"]>[0]> = {}) =>
    services.transfers.send({
      senderId: DEMO,
      contactId: LUIS_CONTACT,
      amount: cents(25_000),
      key: key(1),
      ...overrides,
    });

  it("moves the money atomically and records both sides", async () => {
    const result = must(await send());

    expect(result.replayed).toBe(false);
    expect(result.record).toMatchObject({
      status: "completed",
      amount: 25_000,
      balanceAfter: 1_223_050,
    });
    expect(db.users.get(DEMO)?.balance).toBe(1_223_050);
    expect(db.users.get(user("usr_luis"))?.balance).toBe(255_000);
    expect(db.transactions.get(DEMO)?.[0]).toMatchObject({ direction: "outgoing", amount: 25_000 });
    expect(db.transactions.get(user("usr_luis"))?.[0]).toMatchObject({
      direction: "incoming",
      amount: 25_000,
    });
  });

  it("charges once for the same idempotency key, even for concurrent requests", async () => {
    const [first, second] = await Promise.all([send(), send()]);
    const third = await send();

    expect(db.users.get(DEMO)?.balance).toBe(1_223_050);
    expect([first, second, third].map((r) => r.ok && r.value.replayed).sort()).toEqual([
      false,
      true,
      true,
    ]);
  });

  it("refuses to reuse a key for a different transfer", async () => {
    await send();
    expect(await send({ amount: cents(1) })).toEqual({ ok: false, error: { kind: "KEY_REUSED" } });
  });

  it("validates with the domain rules on the server", async () => {
    expect(
      await send({
        senderId: user("usr_broke"),
        contactId: contact("ct_broke_1"),
        amount: cents(9_000),
      }),
    ).toEqual({
      ok: false,
      error: { kind: "RULES", violations: ["INSUFFICIENT_BALANCE"] },
    });
    expect(await send({ amount: cents(0) })).toEqual({
      ok: false,
      error: { kind: "RULES", violations: ["AMOUNT_NOT_POSITIVE"] },
    });
  });

  it("rejects a contact that is not the sender's", async () => {
    expect(await send({ contactId: contact("ct_empty_1") })).toEqual({
      ok: false,
      error: { kind: "RECIPIENT_NOT_FOUND" },
    });
  });

  it.each([
    ["network_error", "NETWORK_ERROR", 1_248_050],
    ["unknown", "UNKNOWN", 1_248_050],
    ["insufficient_funds", "INSUFFICIENT_FUNDS", 1_248_050],
  ] as const)(
    "scenario %s fails with %s and charges nothing",
    async (scenario, failure, balance) => {
      services = createServices({
        db,
        delay: noDelay,
        now: () => NOW,
        pickScenario: () => scenario,
      });
      expect(await send()).toEqual({ ok: false, error: { kind: "FAILURE", failure } });
      expect(db.users.get(DEMO)?.balance).toBe(balance);
    },
  );

  it("after a network error the same key can be retried and succeeds", async () => {
    let scenario: "network_error" | "success" = "network_error";
    services = createServices({ db, delay: noDelay, now: () => NOW, pickScenario: () => scenario });
    await send();
    scenario = "success";
    expect(must(await send()).record.status).toBe("completed");
  });

  it("a timeout still completes the transfer (the client verifies it later)", async () => {
    services = createServices({
      db,
      delay: noDelay,
      now: () => NOW,
      pickScenario: () => "timeout",
    });
    const result = must(await send());
    expect(result.slow).toBe(true);
    expect((await services.transfers.status(DEMO, key(1)))?.status).toBe("completed");
  });

  it("rejects concurrent requests that reuse a key for a different transfer", async () => {
    const [first, second] = await Promise.all([send(), send({ amount: cents(1) })]);
    expect(first.ok).toBe(true);
    expect(second).toEqual({ ok: false, error: { kind: "KEY_REUSED" } });
    expect(db.users.get(DEMO)?.balance).toBe(1_223_050);
  });

  it("re-checks the balance at settlement when another transfer spent it meanwhile", async () => {
    const broke = {
      senderId: user("usr_broke"),
      contactId: contact("ct_broke_1"),
      amount: cents(6_000),
    };
    const [first, second] = await Promise.all([
      send({ ...broke, key: key(2) }),
      send({ ...broke, key: key(3) }),
    ]);

    expect(first.ok).toBe(true);
    expect(second).toEqual({
      ok: false,
      error: { kind: "FAILURE", failure: "INSUFFICIENT_FUNDS" },
    });
    expect(db.users.get(user("usr_broke"))?.balance).toBe(2_550);
  });

  it("reports an unknown key as not found", async () => {
    expect(await services.transfers.status(DEMO, key(99))).toBeNull();
  });

  it("finds a receipt by folio, only among the sender's own transfers", async () => {
    const { record } = must(await send());
    expect(await services.transfers.receipt(DEMO, record.transactionId)).toEqual(record);
    expect(await services.transfers.receipt(user("usr_luis"), record.transactionId)).toBeNull();
  });
});
