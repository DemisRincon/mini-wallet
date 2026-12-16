import { describe, expect, it } from "@jest/globals";
import { err, ok } from "./result";
import type { Result } from "./result.types";

type DivisionError = "DIVISION_BY_ZERO";

function divide(a: number, b: number): Result<number, DivisionError> {
  return b === 0 ? err("DIVISION_BY_ZERO") : ok(a / b);
}

describe("Result", () => {
  it("wraps a successful value", () => {
    expect(ok(42)).toEqual({ ok: true, value: 42 });
  });

  it("wraps an expected error", () => {
    expect(err("DIVISION_BY_ZERO")).toEqual({ ok: false, error: "DIVISION_BY_ZERO" });
  });

  it("narrows the type through the `ok` discriminant", () => {
    const result = divide(10, 2);

    if (!result.ok) {
      throw new Error("expected a successful result");
    }
    // `result.value` is only reachable after checking `ok` (compile-time guarantee).
    expect(result.value).toBe(5);
  });

  it("forces callers to look at the error instead of throwing", () => {
    const result = divide(1, 0);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("DIVISION_BY_ZERO");
    }
  });

  it("is immutable at the type level", () => {
    const result = ok({ amount: 100 });
    // @ts-expect-error: Result properties are readonly.
    result.ok = false;
    expect(result.value.amount).toBe(100);
  });
});
