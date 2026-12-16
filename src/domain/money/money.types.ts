import type { Brand } from "../shared/brand.types";

/**
 * Money is an integer number of centavos of MXN, the only currency (ADR-009, ADR-020 S2). Floats are never used for amounts:
 * `0.1 + 0.2 !== 0.3` is unacceptable in a wallet. `Cents` is always a non-negative
 * safe integer; whether an amount must be greater than zero is a business rule that
 * lives in the transfer rules, not here.
 */
export type Cents = Brand<number, "Cents">;

export type AmountError =
  "AMOUNT_REQUIRED" | "AMOUNT_INVALID_FORMAT" | "AMOUNT_TOO_PRECISE" | "AMOUNT_TOO_LARGE";
