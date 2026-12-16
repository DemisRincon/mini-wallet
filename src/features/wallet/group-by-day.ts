import type { Transaction } from "@/domain/transaction.types";
import { calendarDay, dayLabel } from "@/shared/lib/dates";
import type { TransactionGroup } from "./wallet.types";

/**
 * Groups a newest-first history by calendar day, keeping the order. Runs on the
 * server with the request's `now`, so "Hoy" and "Ayer" never disagree with the
 * browser (the HTML arrives already labeled).
 */
export function groupByDay(transactions: readonly Transaction[], now: Date): TransactionGroup[] {
  const groups: TransactionGroup[] = [];
  for (const transaction of transactions) {
    const date = new Date(transaction.createdAt);
    const day = calendarDay(date);
    const last = groups.at(-1);
    if (last?.day === day) last.items.push(transaction);
    else groups.push({ day, label: dayLabel(date, now), items: [transaction] });
  }
  return groups;
}
