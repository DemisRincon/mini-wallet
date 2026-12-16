/** @jest-environment node */
import { beforeEach, describe, expect, it } from "@jest/globals";
import {
  IDEMPOTENCY_HEADER,
  REPLAYED_HEADER,
  SCENARIO_HEADER,
  transferDto,
} from "@/features/transfers/contracts";
import { meResponseSchema } from "@/features/wallet/contracts";
import { problemSchema } from "@/shared/api/problem";
import { resetDb } from "@/server/db/mock-db";
import { call, sessionFor } from "@/test/api";
import * as meRoute from "../me/route";
import * as statusRoute from "./[idempotencyKey]/route";
import * as transfersRoute from "./route";

const KEY = "3b241101-e2bb-4255-8caf-4136c566a962";
const LUIS = "ct_demo_1";

beforeEach(() => {
  resetDb(new Date("2026-12-15T18:00:00.000Z"));
});

async function send(
  options: { body?: unknown; key?: string | null; scenario?: string; user?: string } = {},
) {
  const headers: Record<string, string> = { [SCENARIO_HEADER]: options.scenario ?? "success" };
  if (options.key !== null) headers[IDEMPOTENCY_HEADER] = options.key ?? KEY;
  return call(transfersRoute.POST, "/api/transfers", {
    method: "POST",
    cookie: await sessionFor(options.user ?? "usr_demo"),
    body: options.body ?? { contactId: LUIS, amount: 25_000 },
    headers,
  });
}

async function balanceOf(user: string) {
  const response = await call(meRoute.GET, "/api/me", { cookie: await sessionFor(user) });
  return meResponseSchema.parse(await response.json()).balance;
}

describe("POST /api/transfers", () => {
  it("sends the money (201) and returns the transfer, matching the contract", async () => {
    const response = await send();

    expect(response.status).toBe(201);
    expect(response.headers.get(REPLAYED_HEADER)).toBeNull();
    expect(transferDto.parse(await response.json())).toMatchObject({
      idempotencyKey: KEY,
      amount: 25_000,
      status: "completed",
      recipient: { id: LUIS, name: "Luis Pérez" },
      balanceAfter: 1_223_050,
    });
    expect(await balanceOf("usr_demo")).toBe(1_223_050);
    expect(await balanceOf("usr_luis")).toBe(255_000);
  });

  it("answers a repeated key with the original outcome (200) and charges once", async () => {
    const first = transferDto.parse(await (await send()).json());
    const again = await send();

    expect(again.status).toBe(200);
    expect(again.headers.get(REPLAYED_HEADER)).toBe("true");
    expect(transferDto.parse(await again.json())).toEqual(first);
    expect(await balanceOf("usr_demo")).toBe(1_223_050);
  });

  it("answers 409 when a key is reused for a different transfer", async () => {
    await send();
    const response = await send({ body: { contactId: LUIS, amount: 100 } });
    expect(problemSchema.parse(await response.json())).toMatchObject({
      status: 409,
      code: "IDEMPOTENCY_KEY_REUSED",
    });
  });

  it.each([
    ["missing", null],
    ["not a UUID v4", "abc"],
  ])("answers 400 when the Idempotency-Key is %s", async (_, key) => {
    const response = await send({ key });
    const body = problemSchema.parse(await response.json());
    expect(body).toMatchObject({ status: 400, code: "VALIDATION_ERROR" });
    expect(body.errors?.[0]?.path).toBe(IDEMPOTENCY_HEADER);
  });

  it.each([
    ["no body", undefined],
    ["a negative amount", { contactId: LUIS, amount: -1 }],
    ["a fractional amount", { contactId: LUIS, amount: 10.5 }],
    ["an amount as text", { contactId: LUIS, amount: "100" }],
    ["no recipient", { amount: 100 }],
  ])("answers 400 to %s", async (_, body) => {
    const response = await send({ body: body ?? "" });
    expect(problemSchema.parse(await response.json())).toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
    });
  });

  it("re-validates the domain rules on the server (422) and explains them in Spanish", async () => {
    const response = await send({
      user: "usr_broke",
      body: { contactId: "ct_broke_1", amount: 0 },
    });
    expect(problemSchema.parse(await response.json())).toMatchObject({
      status: 422,
      code: "BUSINESS_RULE",
      errors: [{ code: "AMOUNT_NOT_POSITIVE", message: expect.any(String) }],
    });
  });

  it("refuses to send more than the balance even if the client skipped the check", async () => {
    const response = await send({
      user: "usr_broke",
      body: { contactId: "ct_broke_1", amount: 9_000 },
    });
    const body = problemSchema.parse(await response.json());
    expect(body.errors?.map((e) => e.code)).toEqual(["INSUFFICIENT_BALANCE"]);
    expect(await balanceOf("usr_broke")).toBe(8_550);
  });

  it.each([
    ["a contact of another user", "ct_empty_1"],
    ["a malformed contact id", "../etc"],
  ])("answers 422 for %s", async (_, contactId) => {
    const response = await send({ body: { contactId, amount: 100 } });
    expect(problemSchema.parse(await response.json())).toMatchObject({
      status: 422,
      code: "RECIPIENT_NOT_FOUND",
    });
  });

  it("answers 429 with Retry-After after 30 transfers in a minute, before charging (G2)", async () => {
    const keys = Array.from({ length: 31 }, () => crypto.randomUUID());
    for (const key of keys.slice(0, 30))
      await send({ key, body: { contactId: LUIS, amount: 100 } });
    const before = await balanceOf("usr_demo");

    const response = await send({ key: keys[30], body: { contactId: LUIS, amount: 100 } });

    expect(response.status).toBe(429);
    expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(problemSchema.parse(await response.json())).toMatchObject({
      code: "RATE_LIMITED",
      retryable: true,
    });
    expect(await balanceOf("usr_demo")).toBe(before);
  });

  it("answers 403 to a cross-site request and does not charge", async () => {
    const response = await call(transfersRoute.POST, "/api/transfers", {
      method: "POST",
      cookie: await sessionFor("usr_demo"),
      body: { contactId: LUIS, amount: 25_000 },
      headers: { origin: "https://evil.example", [IDEMPOTENCY_HEADER]: KEY },
    });
    expect(response.status).toBe(403);
    expect(await balanceOf("usr_demo")).toBe(1_248_050);
  });
});

describe("GET /api/transfers/[idempotencyKey]", () => {
  const status = async (key: string, user = "usr_demo") =>
    call(statusRoute.GET, `/api/transfers/${key}`, {
      cookie: await sessionFor(user),
      params: { idempotencyKey: key },
    });

  it("returns a completed transfer", async () => {
    await send();
    const response = await status(KEY);
    expect(response.status).toBe(200);
    expect(transferDto.parse(await response.json()).idempotencyKey).toBe(KEY);
  });

  it("answers 404 for a key that never settled, and for someone else's key", async () => {
    expect((await status(KEY)).status).toBe(404);
    await send();
    expect((await status(KEY, "usr_empty")).status).toBe(404);
  });

  it("answers 400 to a malformed key", async () => {
    expect((await status("nope")).status).toBe(400);
  });

  it("answers 401 without a session", async () => {
    const response = await call(statusRoute.GET, `/api/transfers/${KEY}`, {
      params: { idempotencyKey: KEY },
    });
    expect(response.status).toBe(401);
  });
});
