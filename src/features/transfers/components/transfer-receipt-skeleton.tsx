import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

/** Same footprint as the receipt card. */
export function TransferReceiptSkeleton() {
  return (
    <Card className="flex flex-col items-center gap-5 p-5" aria-busy="true">
      <span className="sr-only">Cargando comprobante…</span>
      <Skeleton className="size-12 rounded-full" />
      <Skeleton className="h-10 w-44" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-full" />
    </Card>
  );
}
