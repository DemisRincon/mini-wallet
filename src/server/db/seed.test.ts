import { describe, expect, it } from "@jest/globals";
import { seed } from "./seed";

const NOW = new Date("2026-12-15T18:00:00.000Z");
const db = seed(NOW);
const users = [...db.users.values()];
const byEmail = (email: string) =>
  users.find((u) => u.loginIdentifiers.some((i) => i.kind === "email" && i.value === email));

describe("seed data", () => {
  it("has the demo accounts the plan describes", () => {
    for (const email of [
      "ana.lopez@wallet.test",
      "mariana.ortiz@wallet.test",
      "jorge.salas@wallet.test",
      "carlos.mendez@wallet.test",
      "elena.ruiz@wallet.test",
    ]) {
      expect(byEmail(email)).toBeDefined();
    }
  });

  it("lets the demo account sign in with its phone too", () => {
    const demo = byEmail("ana.lopez@wallet.test");
    expect(demo?.loginIdentifiers).toContainEqual({ kind: "phone", value: "5512345678" });
  });

  it("never repeats a login identifier", () => {
    const all = users.flatMap((u) => u.loginIdentifiers.map((i) => `${i.kind}:${i.value}`));
    expect(new Set(all).size).toBe(all.length);
  });

  it("gives the demo account enough history to paginate, newest first", () => {
    const demo = byEmail("ana.lopez@wallet.test");
    const history = demo ? (db.transactions.get(demo.user.id) ?? []) : [];

    expect(history.length).toBeGreaterThan(20);
    const times = history.map((t) => Date.parse(t.createdAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(history.every((t) => t.amount > 0 && Date.parse(t.createdAt) <= NOW.getTime())).toBe(
      true,
    );
    expect(new Set(history.map((t) => t.status))).toEqual(
      new Set(["completed", "pending", "failed"]),
    );
    expect(new Set(history.map((t) => t.direction))).toEqual(new Set(["incoming", "outgoing"]));
  });

  it("covers the empty, low-balance and failing-home cases", () => {
    const empty = byEmail("mariana.ortiz@wallet.test");
    const broke = byEmail("carlos.mendez@wallet.test");
    const error = byEmail("elena.ruiz@wallet.test");

    expect(empty && db.transactions.get(empty.user.id)).toEqual([]);
    expect(broke?.balance).toBeLessThan(10_000);
    expect(error?.simulate.homeFailure).toBe(true);
    expect(byEmail("ana.lopez@wallet.test")?.simulate.homeFailure).toBe(false);
    expect(byEmail("jorge.salas@wallet.test")?.simulate.loginFailure).toBe(true);
  });

  it("only has contacts that point to existing accounts other than the owner", () => {
    for (const [ownerId, contacts] of db.contacts) {
      for (const contact of contacts) {
        expect(db.users.has(contact.userId)).toBe(true);
        expect(contact.userId).not.toBe(ownerId);
      }
    }
  });

  it("uses contact ids that do not reveal the account behind them", () => {
    for (const contacts of db.contacts.values()) {
      for (const contact of contacts) expect(contact.id).not.toContain(contact.userId);
    }
  });

  it("is deterministic for the same date", () => {
    expect(seed(NOW)).toEqual(seed(NOW));
  });
});
