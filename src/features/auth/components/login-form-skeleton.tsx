import { Skeleton } from "@/shared/ui/skeleton";

/** Same footprint as LoginForm while `?returnTo=` is read at request time. */
export function LoginFormSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden>
      <Skeleton className="h-[4.75rem]" />
      <Skeleton className="h-12" />
    </div>
  );
}
