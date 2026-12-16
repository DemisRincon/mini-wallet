import { cn } from "@/shared/lib/cn";

/**
 * Placeholder with the shape of the content that is loading. Decorative: the region
 * that contains skeletons sets `aria-busy="true"` and, if needed, a Spinner label.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-sm bg-border", className)} />;
}
