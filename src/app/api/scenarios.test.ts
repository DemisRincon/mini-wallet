/** @jest-environment node */
import { afterEach, beforeEach, describe, expect, it } from "@jest/globals";
import { contactDto } from "@/features/contacts/contracts";
import { IDEMPOTENCY_HEADER, SCENARIO_HEADER, transferDto } from "@/features/transfers/contracts";
import { meResponseSchema, transactionsResponseSchema } from "@/features/wallet/contracts";
import { problemSchema } from "@/shared/api/problem";
import { resetDb } from "@/server/db/mock-db";
import { env } from "@/server/env";
import { call, sessionFor } from "@/test/api";
import * as contactsRoute from "./contacts/route";
import * as meRoute from "./me/route";
import * as transactionsRoute from "./transactions/route";
import * as statusRoute from "./transfers/[idempotencyKey]/route";
import * as transfersRoute from "./transfers/route";

const START = 1_248_050;
const mutableEnv = env as { MOCK_LATENCY_MS: number };
const envBefore = { ...mutableEnv };

beforeEach(() => {
  resetDb(new Date("2026-12-15T18:00:00.000Z"));
});
afterEach(() => {
  mutableEnv.MOCK_LATENCY_MS = envBefore.MOCK_LATENCY_MS;
});

const key = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

async function send(options: {
  key: string;
  scenario?: string;
  amount?: number;
  contactId?: string;
  user?: string;
}) {
  const headers: Record<string, string> = { [IDEMPOTENCY_HEADER]: options.key };
  if (options.scenario) headers[SCENARIO_HEADER] = options.scenario;
  return call(transfersRoute.POST, "/api/transfers", {
    method: "POST",
    cookie: await sessionFor(options.user ?? "usr_demo"),
    body: { contactId: options.contactId ?? "ct_demo_1", amount: options.amount ?? 10_000 },
    headers,
  });
}

async function balanceOf(user = "usr_demo") {
  const response = await call(meRoute.GET, "/api/me", { cookie: await sessionFor(user) });
  return meResponseSchema.parse(await response.json()).balance;
}

async function statusOf(idempotencyKey: string) {
  const response = await call(statusRoute.GET, `/api/transfers/${idempotencyKey}`, {
    cookie: await sessionFor("usr_demo"),
    params: { idempotencyKey },
  });
  return response.status;
}

describe("forced confirmation scenarios (the five outcomes of the challenge)", () => {
  it.each([
    ["success", 201, null, START - 10_000, 200],
    ["network_error", 503, { code: "NETWORK_ERROR", retryable: true }, START, 404],
    ["insufficient_funds", 422, { code: "INSUFFICIENT_FUNDS", retryable: false }, START, 404],
    ["timeout", 504, { code: "TIMEOUT", retryable: false }, START - 10_000, 200],
    ["unknown", 500, { code: "UNKNOWN", retryable: false }, START, 404],
  ] as const)(
    "%s → %i, balance and status as expected",
    async (scenario, status, problem, balance, lookup) => {
      const response = await send({ key: key(1), scenario });

      expect(response.status).toBe(status);
      if (problem) {
        expect(response.headers.get("content-type")).toBe("application/problem+json");
        expect(problemSchema.parse(await response.json())).toMatchObject(problem);
      } else {
        transferDto.parse(await response.json());
      }
      expect(await balanceOf()).toBe(balance);
      // What GET /api/transfers/[key] tells the client after each outcome.
      expect(await statusOf(key(1))).toBe(lookup);
    },
  );

  it("after a network error, retrying with the same key succeeds and charges once", async () => {
    expect((await send({ key: key(2), scenario: "network_error" })).status).toBe(503);
    expect((await send({ key: key(2), scenario: "success" })).status).toBe(201);
    expect((await send({ key: key(2), scenario: "success" })).status).toBe(200);
    expect(await balanceOf()).toBe(START - 10_000);
  });

  it("after a timeout, a retry with the same key returns the stored transfer instead of charging again", async () => {
    expect((await send({ key: key(3), scenario: "timeout" })).status).toBe(504);
    const retry = await send({ key: key(3), scenario: "success" });

    expect(retry.status).toBe(200);
    expect(await balanceOf()).toBe(START - 10_000);
  });

  it("answers 400 to an unknown scenario instead of silently succeeding", async () => {
    const response = await send({ key: key(4), scenario: "explode" });
    expect(problemSchema.parse(await response.json()).errors?.[0]).toMatchObject({
      path: SCENARIO_HEADER,
      code: "UNKNOWN_SCENARIO",
    });
    expect(await balanceOf()).toBe(START);
  });

  it("never echoes the unknown value back", async () => {
    const response = await send({ key: key(6), scenario: "<script>x</script>" });
    expect(await response.text()).not.toContain("<script>");
  });

  it("draws the outcome when no scenario is picked", async () => {
    const statuses = new Set<number>();
    for (let i = 0; i < 30; i += 1) {
      statuses.add((await send({ key: key(100 + i), amount: 1 })).status);
    }
    // ADR-014: success most of the time; never the 400 of an unknown scenario.
    expect(statuses.has(201)).toBe(true);
    expect(statuses.has(400)).toBe(false);
  });
});

describe("idempotency under concurrency", () => {
  // A real delay between the key check and the settlement, so every request is
  // inside that window at the same time (with 0 ms they would run one after another).
  beforeEach(() => {
    mutableEnv.MOCK_LATENCY_MS = 20;
  });

  it("ten simultaneous requests with the same key charge exactly once", async () => {
    const responses = await Promise.all(
      Array.from({ length: 10 }, () => send({ key: key(5), scenario: "success" })),
    );
    const statuses = responses.map((r) => r.status).sort();

    expect(statuses).toEqual([200, 200, 200, 200, 200, 200, 200, 200, 200, 201]);
    expect(await balanceOf()).toBe(START - 10_000);
    expect(await balanceOf("usr_luis")).toBe(230_000 + 10_000);
  });

  it("simultaneous transfers with different keys cannot overdraw the account", async () => {
    // carlos.mendez@ has $85.50; three $40 transfers fit only twice.
    const responses = await Promise.all(
      [6, 7, 8].map((n) =>
        send({
          key: key(n),
          scenario: "success",
          user: "usr_broke",
          contactId: "ct_broke_1",
          amount: 4_000,
        }),
      ),
    );
    const statuses = responses.map((r) => r.status).sort();

    expect(statuses).toEqual([201, 201, 422]);
    expect(await balanceOf("usr_broke")).toBe(550);
  });
});

describe("the whole flow through the API", () => {
  it("add a contact → send money → both histories and balances reflect it", async () => {
    const cookie = await sessionFor("usr_empty");
    const added = await call(contactsRoute.POST, "/api/contacts", {
      method: "POST",
      cookie,
      body: { identifier: "valeria.torres@wallet.test" },
    });
    const contact = contactDto.parse(await added.json());

    const sent = await send({
      key: key(9),
      scenario: "success",
      user: "usr_empty",
      contactId: contact.id,
      amount: 12_345,
    });
    expect(transferDto.parse(await sent.json())).toMatchObject({
      amount: 12_345,
      balanceAfter: 50_000 - 12_345,
    });

    const mine = transactionsResponseSchema.parse(
      await (await call(transactionsRoute.GET, "/api/transactions", { cookie })).json(),
    );
    expect(mine.items).toEqual([
      expect.objectContaining({
        direction: "outgoing",
        amount: 12_345,
        counterparty: expect.objectContaining({ name: "Valeria Torres" }),
      }),
    ]);

    const theirs = transactionsResponseSchema.parse(
      await (
        await call(transactionsRoute.GET, "/api/transactions?limit=1", {
          cookie: await sessionFor("usr_valeria"),
        })
      ).json(),
    );
    expect(theirs.items[0]).toMatchObject({
      direction: "incoming",
      amount: 12_345,
      counterparty: { name: "Mariana Ortiz" },
    });
    expect(await balanceOf("usr_valeria")).toBe(610_000 + 12_345);
  });
});
