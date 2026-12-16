import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

/** Same footprint as BalanceCard, so nothing jumps when the balance streams in. */
export function BalanceCardSkeleton() {
  return (
    <Card className="flex flex-col gap-4 p-5" aria-busy="true">
      <span className="sr-only">Cargando saldo…</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-48" />
      </div>
      <Skeleton className="h-12 w-full" />
    </Card>
  );
}
