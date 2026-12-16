import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";
import { Spinner } from "./spinner";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors select-none disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-brand text-brand-fg enabled:hover:bg-brand-hover",
        secondary: "border border-border-strong bg-surface text-text enabled:hover:bg-brand-subtle",
        ghost: "bg-transparent text-brand-text enabled:hover:bg-brand-subtle",
        danger: "bg-danger-solid text-danger-fg enabled:hover:opacity-90",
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

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Disables the button and shows a spinner: prevents double submits. */
    loading?: boolean;
  };

export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}
