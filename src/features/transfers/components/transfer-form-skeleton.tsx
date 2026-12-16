import { Skeleton } from "@/shared/ui/skeleton";

/** Same footprint as the form, so nothing jumps when it streams in. */
export function TransferFormSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-busy="true">
      <span className="sr-only">Cargando formulario…</span>
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-4 w-40" />
    </div>
  );
}
