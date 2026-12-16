import type { Transaction } from "@/domain/transaction.types";

/** Transactions of one calendar day (Mexico City), as the list shows them. */
export type TransactionGroup = {
  /** "2026-12-16": stable React key. */
  day: string;
  /** "Hoy", "Ayer" or "14 de diciembre". */
  label: string;
  items: Transaction[];
};
