import { io } from "next/cache";
import { getRecentTransactions } from "@/server/queries/wallet";
import { groupByDay } from "../group-by-day";
import { TransactionList } from "./transaction-list";
import { TransactionsEmpty } from "./transactions-empty";

/** Server Component: reads the latest movements and groups them by day on the server. */
export async function TransactionsSection() {
  const { items } = await getRecentTransactions();
  if (items.length === 0) return <TransactionsEmpty />;
  // The clock is IO under Cache Components: read it at request time, never prerendered.
  await io();
  return <TransactionList groups={groupByDay(items, new Date())} />;
}
