import type { Metadata } from "next";
import { Suspense } from "react";
import { BalanceCardSkeleton } from "@/features/wallet/components/balance-card-skeleton";
import { BalanceSection } from "@/features/wallet/components/balance-section";
import { Greeting } from "@/features/wallet/components/greeting";
import { TransactionListSkeleton } from "@/features/wallet/components/transaction-list-skeleton";
import { TransactionsSection } from "@/features/wallet/components/transactions-section";
import { RefreshOnReturn } from "@/shared/ui/refresh-on-return";
import { SectionErrorBoundary } from "@/shared/ui/section-error-boundary";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata: Metadata = { title: "Inicio" };

/**
 * Three independent Suspense boundaries (ADR-015): the static shell paints at once,
 * and greeting, balance and movements each stream in as soon as their data is ready.
 * Balance and movements also have their own error boundary, so one failure leaves
 * the rest of the page usable.
 */
export default function HomePage() {
  return (
    <>
      <RefreshOnReturn />
      <Suspense fallback={<Skeleton className="h-8 w-40" />}>
        <Greeting />
      </Suspense>

      <SectionErrorBoundary title="No pudimos cargar tu saldo">
        <Suspense fallback={<BalanceCardSkeleton />}>
          <BalanceSection />
        </Suspense>
      </SectionErrorBoundary>

      <section aria-labelledby="movimientos" className="flex flex-col gap-3">
        <h2 id="movimientos" className="text-title">
          Movimientos
        </h2>
        <SectionErrorBoundary title="No pudimos cargar tus movimientos">
          <Suspense fallback={<TransactionListSkeleton />}>
            <TransactionsSection />
          </Suspense>
        </SectionErrorBoundary>
      </section>
    </>
  );
}
