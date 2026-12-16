import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { transactionStatusLabels } from "@/domain/messages";
import type { TransactionStatus } from "@/domain/transaction.types";
import { cn } from "@/shared/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-caption font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "border border-border bg-surface text-text-muted",
        brand: "bg-brand-subtle text-brand-text",
        success: "bg-success-subtle text-success",
        warning: "bg-warning-subtle text-warning",
        danger: "bg-danger-subtle text-danger",
        info: "bg-info-subtle text-info",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

type BadgeProps = VariantProps<typeof badgeVariants> & { children: ReactNode; className?: string };

export function Badge({ tone, children, className }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)}>{children}</span>;
}

const STATUS_TONE = {
  completed: "success",
  pending: "warning",
  failed: "danger",
} as const satisfies Record<TransactionStatus, BadgeProps["tone"]>;

/** Status of a transaction, in Spanish, with a colour that matches its meaning. */
export function StatusPill({ status }: { status: TransactionStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{transactionStatusLabels[status]}</Badge>;
}
