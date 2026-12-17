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
  /**
   * Only the name: the list shows nothing else, so the other person's email or phone
   * never leaves the server (data minimization, ADR-022 G6, ADR-037).
   */
  readonly counterparty: { readonly name: string };
};

/** Discriminated by `direction` (ADR-011): the UI switches on it exhaustively. */
export type Transaction =
  | (TransactionBase & { readonly direction: "incoming" })
  | (TransactionBase & { readonly direction: "outgoing" });
