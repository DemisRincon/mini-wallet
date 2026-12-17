/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import type { Cents } from "@/domain/money/money.types";
import type { TransferId, UserId } from "@/domain/shared/ids.types";
import { env } from "@/server/env";
import { createAuditLog, pseudonym } from "./audit";

describe("audit log", () => {
  it("writes one JSON line with the event, the time and the request id", () => {
    const lines: string[] = [];
    const audit = createAuditLog({
      sink: (line) => lines.push(line),
      now: () => new Date("2026-12-16T18:00:00.000Z"),
    });
    audit(
      {
        type: "transfer.completed",
        userId: "usr_demo" as UserId,
        transferId: "tr_1" as TransferId,
        amount: 125_050 as Cents,
        replayed: false,
        late: false,
      },
      "req-1",
    );
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0] ?? "")).toEqual({
      audit: {
        type: "transfer.completed",
        userId: "usr_demo",
        transferId: "tr_1",
        amount: 125_050,
        replayed: false,
        late: false,
        at: "2026-12-16T18:00:00.000Z",
        requestId: "req-1",
      },
    });
  });

  it("has no request id for Server Actions", () => {
    const lines: string[] = [];
    createAuditLog({ sink: (line) => lines.push(line) })({ type: "auth.logout", userId: null });
    expect(JSON.parse(lines[0] ?? "").audit.requestId).toBeNull();
  });
});

describe("pseudonym", () => {
  it("is null, not an error, when the server has no secret (production without it)", async () => {
    const mutable = env as { NODE_ENV: string; SESSION_SECRET?: string };
    const before = { ...mutable };
    mutable.NODE_ENV = "production";
    mutable.SESSION_SECRET = undefined;
    try {
      expect(await pseudonym("email:ana@wallet.test")).toBeNull();
    } finally {
      Object.assign(mutable, before);
    }
  });

  it("is stable for the same input and secret, and never contains the input", async () => {
    const a = await pseudonym("email:ana@wallet.test", "secret-1");
    expect(await pseudonym("email:ana@wallet.test", "secret-1")).toBe(a);
    expect(a).toMatch(/^[A-Za-z0-9_-]{16}$/);
    expect(a).not.toContain("ana");
  });

  it("changes with the input and with the secret", async () => {
    const a = await pseudonym("email:ana@wallet.test", "secret-1");
    expect(await pseudonym("email:luis.perez@wallet.test", "secret-1")).not.toBe(a);
    expect(await pseudonym("email:ana@wallet.test", "secret-2")).not.toBe(a);
  });
});
