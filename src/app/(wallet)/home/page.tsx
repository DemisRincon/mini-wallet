import type { Metadata } from "next";
import { Suspense } from "react";
import { BalanceCardSkeleton } from "@/features/wallet/components/balance-card-skeleton";
import { BalanceSection } from "@/features/wallet/components/balance-section";
import { Greeting } from "@/features/wallet/components/greeting";
import { TransactionListSkeleton } from "@/features/wallet/components/transaction-list-skeleton";
import { TransactionsSection } from "@/features/wallet/components/transactions-section";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata: Metadata = { title: "Inicio" };

/**
 * Three independent Suspense boundaries (ADR-015): the static shell paints at once,
 * and greeting, balance and movements each stream in as soon as their data is ready.
 */
export default function HomePage() {
  return (
    <>
      <Suspense fallback={<Skeleton className="h-8 w-40" />}>
        <Greeting />
      </Suspense>

      <Suspense fallback={<BalanceCardSkeleton />}>
        <BalanceSection />
      </Suspense>

      <section aria-labelledby="movimientos" className="flex flex-col gap-3">
        <h2 id="movimientos" className="text-title">
          Movimientos
        </h2>
        <Suspense fallback={<TransactionListSkeleton />}>
          <TransactionsSection />
        </Suspense>
      </section>
    </>
  );
}
