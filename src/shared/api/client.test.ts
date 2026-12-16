/** @jest-environment node */
import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { z } from "zod";
import { requestJson } from "./client";
import { lastSessionActivity, touchSession } from "./session-activity";

const schema = z.object({ id: z.string() });
const fetchMock = jest.fn<typeof fetch>();
global.fetch = fetchMock;

afterEach(() => {
  fetchMock.mockReset();
});

const problem = (status: number, extra: Record<string, unknown> = {}) =>
  new Response(
    JSON.stringify({
      type: "urn:mini-wallet:problem:x",
      title: "Ese contacto ya está en tu lista",
      status,
      code: "CONTACT_EXISTS",
      retryable: false,
      requestId: "req-1",
      ...extra,
    }),
    { status, headers: { "content-type": "application/problem+json" } },
  );

describe("requestJson", () => {
  it("returns the validated body on success", async () => {
    fetchMock.mockResolvedValue(Response.json({ id: "ct_1", extra: true }, { status: 201 }));
    await expect(requestJson("/api/x", schema)).resolves.toEqual({
      ok: true,
      value: { id: "ct_1" },
    });
  });

  it("sends JSON bodies same-origin, never cached, with a timeout", async () => {
    fetchMock.mockResolvedValue(Response.json({ id: "ct_1" }));
    await requestJson("/api/x", schema, {
      method: "POST",
      body: { a: 1 },
      headers: { "x-h": "1" },
    });
    const [, init] = fetchMock.mock.calls[0] ?? [];
    expect(init).toMatchObject({
      method: "POST",
      body: '{"a":1}',
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json", accept: "application/json", "x-h": "1" },
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it("keeps the server's problem code and title", async () => {
    fetchMock.mockResolvedValue(problem(409));
    await expect(requestJson("/api/x", schema)).resolves.toEqual({
      ok: false,
      error: {
        code: "CONTACT_EXISTS",
        title: "Ese contacto ya está en tu lista",
        status: 409,
        retryable: false,
        requestId: "req-1",
        errors: undefined,
      },
    });
  });

  it("reads Retry-After on a 429", async () => {
    const response = problem(429, { code: "RATE_LIMITED", retryable: true });
    response.headers.set("retry-after", "60");
    fetchMock.mockResolvedValue(response);
    const result = await requestJson("/api/x", schema);
    expect(!result.ok && result.error.retryAfterSeconds).toBe(60);
  });

  it("reports NETWORK_ERROR when no response arrives", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    const result = await requestJson("/api/x", schema);
    expect(!result.ok && result.error).toMatchObject({
      code: "NETWORK_ERROR",
      status: null,
      retryable: true,
    });
  });

  it("reports TIMEOUT when the server takes too long", async () => {
    fetchMock.mockRejectedValue(new DOMException("timed out", "TimeoutError"));
    const result = await requestJson("/api/x", schema, { timeoutMs: 5 });
    expect(!result.ok && result.error).toMatchObject({ code: "TIMEOUT", retryable: false });
  });

  it("reports UNEXPECTED for an error without a problem body", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 502 }));
    const result = await requestJson("/api/x", schema);
    expect(!result.ok && result.error).toMatchObject({ code: "UNEXPECTED", status: 502 });
  });

  it("reports UNEXPECTED when a success breaks the contract", async () => {
    fetchMock.mockResolvedValue(Response.json({ nope: 1 }));
    const result = await requestJson("/api/x", schema);
    expect(!result.ok && result.error).toMatchObject({ code: "UNEXPECTED", status: 200 });
  });
});

describe("requestJson and the session's idle expiry", () => {
  it("records contact on any answer but 401, which did not renew the session", async () => {
    touchSession(0);
    fetchMock.mockResolvedValue(problem(422));
    await requestJson("/api/x", schema);
    expect(lastSessionActivity()).toBeGreaterThan(0);

    touchSession(0);
    fetchMock.mockResolvedValue(problem(401, { code: "UNAUTHORIZED" }));
    await requestJson("/api/x", schema);
    expect(lastSessionActivity()).toBe(0);

    fetchMock.mockRejectedValue(new TypeError("offline"));
    await requestJson("/api/x", schema);
    expect(lastSessionActivity()).toBe(0);
  });
});
