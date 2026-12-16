import { describe, expect, it } from "@jest/globals";
import { getDb, resetDb } from "./mock-db";

describe("mock database", () => {
  it("is a single shared instance (it survives hot reloads via globalThis)", () => {
    expect(getDb()).toBe(getDb());
  });

  it("can be reset to fresh seed data (used by tests)", () => {
    const before = getDb();
    const after = resetDb(new Date("2026-12-15T18:00:00.000Z"));

    expect(after).not.toBe(before);
    expect(getDb()).toBe(after);
    expect(after.users.size).toBeGreaterThan(0);
  });
});
