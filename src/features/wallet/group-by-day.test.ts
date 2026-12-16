import { describe, expect, it } from "@jest/globals";
import type { Transaction } from "@/domain/transaction.types";
import { groupByDay } from "./group-by-day";

const NOW = new Date("2026-12-16T16:00:00.000Z"); // 10:00 in Mexico City

const tx = (id: string, createdAt: string) =>
  ({
    id,
    createdAt,
    direction: "outgoing",
    amount: 100,
    status: "completed",
    counterparty: { name: "Luis Pérez", identifier: { kind: "phone", value: "5534567890" } },
  }) as unknown as Transaction;

describe("groupByDay", () => {
  it("groups a newest-first history by Mexico City day, keeping the order", () => {
    const groups = groupByDay(
      [
        tx("a", "2026-12-16T15:00:00.000Z"),
        tx("b", "2026-12-16T06:30:00.000Z"),
        tx("c", "2026-12-16T05:30:00.000Z"), // 23:30 on the 15th in Mexico City
        tx("d", "2026-12-10T18:00:00.000Z"),
      ],
      NOW,
    );

    expect(groups.map((g) => [g.label, g.items.map((t) => t.id)])).toEqual([
      ["Hoy", ["a", "b"]],
      ["Ayer", ["c"]],
      ["10 de diciembre", ["d"]],
    ]);
    expect(groups.map((g) => g.day)).toEqual(["2026-12-16", "2026-12-15", "2026-12-10"]);
  });

  it("returns no groups for an empty history", () => {
    expect(groupByDay([], NOW)).toEqual([]);
  });
});
