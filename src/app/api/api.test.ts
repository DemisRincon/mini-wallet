/** @jest-environment node */
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { contactDto, contactsResponseSchema } from "@/features/contacts/contracts";
import { meResponseSchema, transactionsResponseSchema } from "@/features/wallet/contracts";
import { problemSchema, type ProblemCode } from "@/shared/api/problem";
import { sessionSecret } from "@/server/auth/session-cookie";
import { verifySessionToken } from "@/server/auth/session-token";
import { getServices } from "@/server/container";
import { resetDb } from "@/server/db/mock-db";
import { call, sessionFor } from "@/test/api";
import * as contactsRoute from "./contacts/route";
import * as meRoute from "./me/route";
import * as transactionsRoute from "./transactions/route";

beforeEach(() => {
  resetDb(new Date("2026-12-15T18:00:00.000Z"));
});

async function expectProblem(response: Response, status: number, code: ProblemCode) {
  expect(response.status).toBe(status);
  expect(response.headers.get("content-type")).toBe("application/problem+json");
  const body = problemSchema.parse(await response.json());
  expect(body).toMatchObject({ status, code, requestId: response.headers.get("x-request-id") });
  return body;
}

describe("every endpoint", () => {
  it.each([
    ["GET /api/me", () => call(meRoute.GET, "/api/me")],
    ["GET /api/transactions", () => call(transactionsRoute.GET, "/api/transactions")],
    ["GET /api/contacts", () => call(contactsRoute.GET, "/api/contacts")],
    [
      "POST /api/contacts",
      () => call(contactsRoute.POST, "/api/contacts", { method: "POST", body: {} }),
    ],
  ])("%s answers 401 without a session", async (_, request) => {
    await expectProblem(await request(), 401, "UNAUTHORIZED");
  });

  it("answers 401 to a forged or tampered cookie", async () => {
    const cookie = (await sessionFor("usr_demo")).replace("usr_demo", "usr_luis");
    await expectProblem(await call(meRoute.GET, "/api/me", { cookie }), 401, "UNAUTHORIZED");
  });

  it("renews the session's idle expiry on every authorized call (G4)", async () => {
    const response = await call(meRoute.GET, "/api/me", { cookie: await sessionFor("usr_demo") });
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toMatch(/^mw_session=usr_demo\./);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Lax");
  });

  it("answers 401 to a revoked session, and serves one this instance never saw (G5)", async () => {
    const cookie = await sessionFor("usr_demo");
    const claims = await verifySessionToken(cookie.split("=")[1], sessionSecret());
    if (!claims) throw new Error("no claims");
    await getServices().auth.endSession(claims, new Date());
    await expectProblem(await call(meRoute.GET, "/api/me", { cookie }), 401, "UNAUTHORIZED");

    // Another serverless instance signed this person in: the signature is the proof.
    const elsewhere = await sessionFor("usr_demo", { register: false });
    expect((await call(meRoute.GET, "/api/me", { cookie: elsewhere })).status).toBe(200);
  });

  it("sends a request id and forbids caching", async () => {
    const response = await call(meRoute.GET, "/api/me", { cookie: await sessionFor("usr_demo") });
    expect(response.headers.get("x-request-id")).toMatch(/^[0-9a-f-]{36}$/);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("reuses a well-formed incoming request id and ignores a malformed one", async () => {
    const cookie = await sessionFor("usr_demo");
    const reused = await call(meRoute.GET, "/api/me", {
      cookie,
      headers: { "x-request-id": "trace_12345678" },
    });
    const replaced = await call(meRoute.GET, "/api/me", {
      cookie,
      headers: { "x-request-id": "<script>" },
    });

    expect(reused.headers.get("x-request-id")).toBe("trace_12345678");
    expect(replaced.headers.get("x-request-id")).not.toBe("<script>");
  });

  it("turns an unexpected error into a 500 problem without leaking it", async () => {
    const error = jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(Response, "json").mockImplementationOnce(() => {
      throw new Error("database password is hunter2");
    });
    const response = await call(meRoute.GET, "/api/me", { cookie: await sessionFor("usr_demo") });
    const body = await expectProblem(response, 500, "UNEXPECTED");

    expect(JSON.stringify(body)).not.toContain("hunter2");
    expect(error).toHaveBeenCalled();
  });
});

describe("GET /api/me", () => {
  it("returns the user and balance, matching the contract", async () => {
    const response = await call(meRoute.GET, "/api/me", { cookie: await sessionFor("usr_demo") });

    expect(response.status).toBe(200);
    expect(meResponseSchema.parse(await response.json())).toEqual({
      user: { name: "Ana López", identifier: { kind: "email", value: "ana.lopez@wallet.test" } },
      balance: 1_248_050,
    });
  });

  it("answers 503 (retryable) for the account that simulates a failing home", async () => {
    const response = await call(meRoute.GET, "/api/me", { cookie: await sessionFor("usr_error") });
    expect((await expectProblem(response, 503, "SERVICE_UNAVAILABLE")).retryable).toBe(true);
  });

  it("answers 401 when the session belongs to an account that no longer exists", async () => {
    await expectProblem(
      await call(meRoute.GET, "/api/me", { cookie: await sessionFor("usr_gone") }),
      401,
      "UNAUTHORIZED",
    );
  });
});

describe("GET /api/transactions", () => {
  it("walks every page with the cursor, without gaps or repeats", async () => {
    const cookie = await sessionFor("usr_demo");
    const ids: string[] = [];
    let path: string | null = "/api/transactions?limit=10";
    let pages = 0;

    while (path) {
      const response = await call(transactionsRoute.GET, path, { cookie });
      expect(response.status).toBe(200);
      const page = transactionsResponseSchema.parse(await response.json());
      ids.push(...page.items.map((t) => t.id));
      pages += 1;
      path = page.nextCursor
        ? `/api/transactions?limit=10&cursor=${encodeURIComponent(page.nextCursor)}`
        : null;
    }

    expect(pages).toBe(3);
    expect(ids).toHaveLength(24);
    expect(new Set(ids).size).toBe(24);
  });

  it("names the other person and nothing more: no email or phone (G6)", async () => {
    const response = await call(transactionsRoute.GET, "/api/transactions", {
      cookie: await sessionFor("usr_demo"),
    });
    const { items } = (await response.json()) as { items: { counterparty: object }[] };
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) expect(Object.keys(item.counterparty)).toEqual(["name"]);
  });

  it("uses a page of 20 by default", async () => {
    const response = await call(transactionsRoute.GET, "/api/transactions", {
      cookie: await sessionFor("usr_demo"),
    });
    expect(transactionsResponseSchema.parse(await response.json()).items).toHaveLength(20);
  });

  it("returns an empty page for an account without history", async () => {
    const response = await call(transactionsRoute.GET, "/api/transactions", {
      cookie: await sessionFor("usr_empty"),
    });
    expect(await response.json()).toEqual({ items: [], nextCursor: null });
  });

  it.each(["limit=0", "limit=51", "limit=abc"])("answers 400 to %s", async (query) => {
    const response = await call(transactionsRoute.GET, `/api/transactions?${query}`, {
      cookie: await sessionFor("usr_demo"),
    });
    const body = await expectProblem(response, 400, "VALIDATION_ERROR");
    expect(body.errors?.[0]?.path).toBe("limit");
  });

  it("answers 400 to a cursor it did not issue", async () => {
    const response = await call(transactionsRoute.GET, "/api/transactions?cursor=bogus", {
      cookie: await sessionFor("usr_demo"),
    });
    await expectProblem(response, 400, "INVALID_CURSOR");
  });

  it("answers 503 for the account that simulates a failing home", async () => {
    const response = await call(transactionsRoute.GET, "/api/transactions", {
      cookie: await sessionFor("usr_error"),
    });
    await expectProblem(response, 503, "SERVICE_UNAVAILABLE");
  });
});

describe("/api/contacts", () => {
  it("lists contacts without exposing the account behind them", async () => {
    const response = await call(contactsRoute.GET, "/api/contacts", {
      cookie: await sessionFor("usr_demo"),
    });
    const raw = await response.json();
    const body = contactsResponseSchema.parse(raw);

    expect(body.items.map((c) => c.name)).toEqual([
      "Luis Pérez",
      "Sofía Ramírez",
      "Diego Cruz",
      "Valeria Torres",
    ]);
    expect(JSON.stringify(raw)).not.toContain("usr_luis");
  });

  it("adds a contact (201) that then shows in the list", async () => {
    const cookie = await sessionFor("usr_empty");
    const response = await call(contactsRoute.POST, "/api/contacts", {
      method: "POST",
      cookie,
      body: { identifier: " 55 5678 9012 ", name: "  Diego  " },
    });

    expect(response.status).toBe(201);
    expect(contactDto.parse(await response.json())).toMatchObject({
      name: "Diego",
      identifier: { kind: "phone", value: "5556789012" },
    });
    const list = contactsResponseSchema.parse(
      await (await call(contactsRoute.GET, "/api/contacts", { cookie })).json(),
    );
    expect(list.items).toHaveLength(3);
  });

  it("answers 400 with the field errors in Spanish for an invalid body", async () => {
    const response = await call(contactsRoute.POST, "/api/contacts", {
      method: "POST",
      cookie: await sessionFor("usr_demo"),
      body: { identifier: "ana@", name: "x".repeat(61) },
    });
    const body = await expectProblem(response, 400, "VALIDATION_ERROR");

    expect(body.errors).toEqual([
      { path: "identifier", code: "INVALID_EMAIL", message: expect.stringContaining("correo") },
      { path: "name", code: "too_big", message: "Usa como máximo 60 caracteres." },
    ]);
  });

  it("limits lookups: 429 after 20 new contacts in a minute (G2)", async () => {
    const cookie = await sessionFor("usr_demo");
    const add = () =>
      call(contactsRoute.POST, "/api/contacts", { method: "POST", cookie, body: {} });
    for (let i = 0; i < 20; i++) expect((await add()).status).toBe(400);

    const response = await add();
    await expectProblem(response, 429, "RATE_LIMITED");
    expect(response.headers.get("retry-after")).toBe("60");
  });

  it("answers 400 to a body that is not JSON", async () => {
    const response = await call(contactsRoute.POST, "/api/contacts", {
      method: "POST",
      cookie: await sessionFor("usr_demo"),
      body: "{oops",
    });
    await expectProblem(response, 400, "VALIDATION_ERROR");
  });

  it.each([
    ["nadie@wallet.test", 422, "RECIPIENT_NOT_FOUND"],
    ["ana.lopez@wallet.test", 422, "SELF_CONTACT"],
    ["5534567890", 409, "CONTACT_EXISTS"],
  ] as const)("answers %s with %i %s", async (identifier, status, code) => {
    const response = await call(contactsRoute.POST, "/api/contacts", {
      method: "POST",
      cookie: await sessionFor("usr_demo"),
      body: { identifier },
    });
    await expectProblem(response, status, code);
  });

  it.each([
    ["another site", { origin: "https://evil.example" }],
    ["no Origin header", {}],
  ])("answers 403 to a mutation from %s", async (_, headers) => {
    const response = await call(contactsRoute.POST, "/api/contacts", {
      method: "POST",
      cookie: await sessionFor("usr_demo"),
      body: undefined,
      headers,
    });
    await expectProblem(response, 403, "FORBIDDEN_ORIGIN");
  });
});
