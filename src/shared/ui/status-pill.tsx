import { transactionStatusLabels } from "@/domain/messages";
import type { TransactionStatus } from "@/domain/transaction.types";
import { Badge, type BadgeProps } from "./badge";

const STATUS_TONE = {
  completed: "success",
  pending: "warning",
  failed: "danger",
} as const satisfies Record<TransactionStatus, BadgeProps["tone"]>;

/** Status of a transaction, in Spanish, with a colour that matches its meaning. */
export function StatusPill({ status }: { status: TransactionStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{transactionStatusLabels[status]}</Badge>;
}
