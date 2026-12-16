import type { Identifier } from "./identity/identifier.types";
import type { Cents } from "./money/money.types";
import type { TransferId } from "./shared/ids.types";

export type TransactionStatus = "completed" | "pending" | "failed";

type TransactionBase = {
  readonly id: TransferId;
  /** Always positive; the direction says whether money came in or went out. */
  readonly amount: Cents;
  readonly status: TransactionStatus;
  /** ISO 8601, UTC. */
  readonly createdAt: string;
  readonly counterparty: { readonly name: string; readonly identifier: Identifier };
};

/** Discriminated by `direction` (ADR-011): the UI switches on it exhaustively. */
export type Transaction =
  | (TransactionBase & { readonly direction: "incoming" })
  | (TransactionBase & { readonly direction: "outgoing" });
