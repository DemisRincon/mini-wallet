import { getBalance } from "@/server/queries/wallet";
import { BalanceCard } from "./balance-card";

/** Server Component: reads the balance at request time; render it behind Suspense. */
export async function BalanceSection() {
  return <BalanceCard balance={await getBalance()} />;
}
