import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

/** Same footprint as the summary, so nothing jumps when the draft is read. */
export function TransferReviewSkeleton() {
  return (
    <Card className="flex flex-col gap-5 p-5" aria-busy="true">
      <span className="sr-only">Cargando resumen…</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-44" />
      </div>
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-full" />
    </Card>
  );
}
