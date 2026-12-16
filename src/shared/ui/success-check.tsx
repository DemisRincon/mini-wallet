import { cn } from "@/shared/lib/cn";

/**
 * The success mark of a completed transfer: the circle comes in and the check draws
 * itself. It shows once per transfer, so it may carry a little delight (Phase 10). With
 * reduced motion it only fades in (globals.css). Decorative: the text next to it says
 * what happened.
 */
export function SuccessCheck({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("animate-check-pop text-success", className)}
    >
      <circle cx="12" cy="12" r="10" />
      {/* pathLength="1" lets the dash animation work in fractions of the path. */}
      <path d="m9 12 2 2 4-4" pathLength={1} strokeDasharray={1} className="animate-check-draw" />
    </svg>
  );
}
