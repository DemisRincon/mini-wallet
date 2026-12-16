import { describe, expect, it } from "@jest/globals";
import { add, compare, formatMXN, parseAmount, subtract, toCents } from "./money";
import type { Cents } from "./money.types";

/** Test helper: builds Cents from a literal that is known to be valid. */
function c(value: number): Cents {
  const result = toCents(value);
  if (!result.ok) throw new Error(`invalid cents in test: ${value}`);
  return result.value;
}

describe("toCents", () => {
  it.each([0, 1, 150_000, Number.MAX_SAFE_INTEGER])("accepts the non-negative integer %d", (n) => {
    expect(toCents(n)).toEqual({ ok: true, value: n });
  });

  it.each([-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    "rejects %d",
    (n) => {
      expect(toCents(n)).toEqual({ ok: false, error: "AMOUNT_INVALID_FORMAT" });
    },
  );
});

describe("parseAmount", () => {
  it.each([
    ["0", 0],
    ["10", 1_000],
    ["  10 ", 1_000],
    ["10.5", 1_050],
    ["10.50", 1_050],
    ["0.01", 1],
    ["1,000.50", 100_050],
    ["1,234,567.89", 123_456_789],
    ["$250", 25_000],
    ["$ 1,000", 100_000],
    ["007", 700],
  ])("parses %j as %d cents", (raw, expected) => {
    expect(parseAmount(raw)).toEqual({ ok: true, value: expected });
  });

  it("is exact where floating point is not (0.1 + 0.2)", () => {
    expect(0.1 + 0.2).not.toBe(0.3);

    const a = parseAmount("0.1");
    const b = parseAmount("0.2");
    if (!a.ok || !b.ok) throw new Error("expected valid amounts");
    expect(add(a.value, b.value)).toEqual({ ok: true, value: 30 });
  });

  it.each([[""], ["   "]])("requires a value (%j)", (raw) => {
    expect(parseAmount(raw)).toEqual({ ok: false, error: "AMOUNT_REQUIRED" });
  });

  it.each([
    ["abc"],
    ["-5"],
    ["+5"],
    ["1.000,50"], // European format: ambiguous for an es-MX user, rejected rather than guessed.
    ["1,00"],
    ["1,0000"],
    ["10."],
    [".5"],
    ["1e3"],
    ["1 000"],
    ["10.5.0"],
    ["$"],
  ])("rejects the malformed amount %j", (raw) => {
    expect(parseAmount(raw)).toEqual({ ok: false, error: "AMOUNT_INVALID_FORMAT" });
  });

  it.each([["0.001"], ["10.999"]])("rejects more than two decimals (%j)", (raw) => {
    expect(parseAmount(raw)).toEqual({ ok: false, error: "AMOUNT_TOO_PRECISE" });
  });

  it("accepts the largest representable amount and rejects one cent more", () => {
    expect(parseAmount("90,071,992,547,409.91")).toEqual({
      ok: true,
      value: Number.MAX_SAFE_INTEGER,
    });
    expect(parseAmount("90071992547409.92")).toEqual({ ok: false, error: "AMOUNT_TOO_LARGE" });
    expect(parseAmount("1".repeat(40))).toEqual({ ok: false, error: "AMOUNT_TOO_LARGE" });
  });
});

describe("arithmetic", () => {
  it("adds", () => {
    expect(add(c(1_050), c(2_000))).toEqual({ ok: true, value: 3_050 });
  });

  it("refuses to add beyond the safe integer range", () => {
    expect(add(c(Number.MAX_SAFE_INTEGER), c(1))).toEqual({
      ok: false,
      error: "AMOUNT_TOO_LARGE",
    });
  });

  it("subtracts down to exactly zero (spending the whole balance)", () => {
    expect(subtract(c(10_000), c(10_000))).toEqual({ ok: true, value: 0 });
  });

  it("refuses a result below zero (one cent more than the balance)", () => {
    expect(subtract(c(10_000), c(10_001))).toEqual({ ok: false, error: "NEGATIVE_AMOUNT" });
  });

  it.each([
    [100, 200, -1],
    [200, 200, 0],
    [300, 200, 1],
  ] as const)("compares %d with %d as %d", (a, b, expected) => {
    expect(compare(c(a), c(b))).toBe(expected);
  });
});

describe("formatMXN", () => {
  it.each([
    [0, "$0.00"],
    [1, "$0.01"],
    [1_050, "$10.50"],
    [100_050, "$1,000.50"],
    [Number.MAX_SAFE_INTEGER, "$90,071,992,547,409.91"],
  ])("formats %d cents as %s", (cents, expected) => {
    expect(formatMXN(c(cents))).toBe(expected);
  });

  it("round-trips with parseAmount", () => {
    const parsed = parseAmount(formatMXN(c(123_456_789)));
    expect(parsed).toEqual({ ok: true, value: 123_456_789 });
  });

  it("does not accept a plain number (compile-time check)", () => {
    // @ts-expect-error: amounts must be parsed or validated into Cents first.
    expect(() => formatMXN(1_000)).not.toThrow();
  });
});
