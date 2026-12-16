import { Check } from "lucide-react";
import { cn } from "@/shared/lib/cn";

type StepperProps = {
  /** Accessible name of the list, e.g. "Pasos del envío". */
  label: string;
  steps: readonly string[];
  /** Zero-based index of the current step. */
  current: number;
  className?: string;
};

export function Stepper({ label, steps, current, className }: StepperProps) {
  return (
    <ol aria-label={label} className={cn("flex items-center gap-2", className)}>
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className="flex flex-1 items-center gap-2 text-caption"
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full font-semibold",
                done && "bg-brand text-brand-fg",
                active && "bg-brand-subtle text-brand-text ring-2 ring-brand",
                !done && !active && "border border-border-strong bg-surface text-text-muted",
              )}
            >
              {done ? <Check aria-hidden="true" className="size-3.5" /> : index + 1}
            </span>
            <span className={cn(active ? "font-semibold text-text" : "text-text-muted")}>
              {step}
              {done ? <span className="sr-only"> (completado)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
