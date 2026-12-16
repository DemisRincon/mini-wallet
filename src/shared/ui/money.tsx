import { formatMXN } from "@/domain/money/money";
import type { Cents } from "@/domain/money/money.types";
import type { Transaction } from "@/domain/transaction.types";
import { cn } from "@/shared/lib/cn";

type MoneyProps = {
  amount: Cents;
  /** Adds a sign and colour. Outgoing money is not an error, so it is not red. */
  direction?: Transaction["direction"];
  className?: string;
};

const MINUS = "\u2212"; // typographic minus, same width as "+"

export function Money({ amount, direction, className }: MoneyProps) {
  const sign = direction === "incoming" ? "+" : direction === "outgoing" ? MINUS : "";
  return (
    <span
      className={cn(
        "tabular-nums",
        direction === "incoming" ? "text-success" : "text-text",
        "font-medium",
        className,
      )}
    >
      {sign}
      {formatMXN(amount)}
    </span>
  );
}
