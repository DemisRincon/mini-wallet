import type { Brand } from "../shared/brand.types";
import { err, ok, type Result } from "../shared/result";

/**
 * Money is an integer number of centavos of MXN, the only currency (ADR-009, ADR-020 S2). Floats are never used for amounts:
 * `0.1 + 0.2 !== 0.3` is unacceptable in a wallet. `Cents` is always a non-negative
 * safe integer; whether an amount must be greater than zero is a business rule that
 * lives in the transfer rules, not here.
 */
export type Cents = Brand<number, "Cents">;

export type AmountError =
  "AMOUNT_REQUIRED" | "AMOUNT_INVALID_FORMAT" | "AMOUNT_TOO_PRECISE" | "AMOUNT_TOO_LARGE";

const CENTS_PER_PESO = 100;
const MAX_CENTS = BigInt(Number.MAX_SAFE_INTEGER);

/**
 * es-MX input: optional "$", digits with optional thousands commas in groups of three,
 * and an optional decimal point. Signs, exponents and the European "1.000,50" are
 * rejected instead of guessed.
 */
const AMOUNT_PATTERN = /^\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/;

export function toCents(value: number): Result<Cents, "AMOUNT_INVALID_FORMAT"> {
  return Number.isSafeInteger(value) && value >= 0
    ? ok(value as Cents)
    : err("AMOUNT_INVALID_FORMAT");
}

/** Parses what a person types into an amount field. Works on the digits, never on floats. */
export function parseAmount(raw: string): Result<Cents, AmountError> {
  const input = raw.trim();
  if (input === "") return err("AMOUNT_REQUIRED");

  const match = AMOUNT_PATTERN.exec(input);
  if (!match) return err("AMOUNT_INVALID_FORMAT");

  const [, integerPart = "", fraction = ""] = match;
  if (fraction.length > 2) return err("AMOUNT_TOO_PRECISE");

  // BigInt keeps the arithmetic exact for inputs of any length.
  const cents =
    BigInt(integerPart.replaceAll(",", "")) * BigInt(CENTS_PER_PESO) +
    BigInt(fraction.padEnd(2, "0"));
  if (cents > MAX_CENTS) return err("AMOUNT_TOO_LARGE");

  return ok(Number(cents) as Cents);
}

export function add(a: Cents, b: Cents): Result<Cents, "AMOUNT_TOO_LARGE"> {
  const sum = a + b;
  return Number.isSafeInteger(sum) ? ok(sum as Cents) : err("AMOUNT_TOO_LARGE");
}

export function subtract(a: Cents, b: Cents): Result<Cents, "NEGATIVE_AMOUNT"> {
  const difference = a - b;
  return difference >= 0 ? ok(difference as Cents) : err("NEGATIVE_AMOUNT");
}

export function compare(a: Cents, b: Cents): -1 | 0 | 1 {
  return a < b ? -1 : a > b ? 1 : 0;
}

const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

/** "$1,000.50". The amount goes to Intl as an exact decimal string, not as `cents / 100`. */
export function formatMXN(cents: Cents): string {
  const centavos = cents % CENTS_PER_PESO;
  const pesos = (cents - centavos) / CENTS_PER_PESO;
  // Always "<digits>.<2 digits>", a valid numeric literal for Intl.
  const decimal = `${pesos}.${String(centavos).padStart(2, "0")}` as `${number}`;
  return mxn.format(decimal);
}
