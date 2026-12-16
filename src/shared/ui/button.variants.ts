import { cva } from "class-variance-authority";

/**
 * Shared by Button and ButtonLink. Hover uses `not-disabled:` instead of `enabled:`
 * because a link is never :enabled, so `enabled:hover` would never apply to it.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors select-none disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-brand text-brand-fg not-disabled:hover:bg-brand-hover",
        secondary:
          "border border-border-strong bg-surface text-text not-disabled:hover:bg-brand-subtle",
        ghost: "bg-transparent text-brand-text not-disabled:hover:bg-brand-subtle",
        danger: "bg-danger-solid text-danger-fg not-disabled:hover:opacity-90",
      },
      // md and lg meet the 44 px touch target (ADR-016); sm (36 px) is for dense,
      // secondary actions and still exceeds WCAG 2.2's 24 px minimum.
      size: {
        sm: "h-9 px-3 text-caption",
        md: "h-11 px-4 text-body",
        lg: "h-12 px-6 text-body",
      },
      fullWidth: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);
