import { maskIdentifier } from "@/shared/lib/identifier-mask";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { Money } from "@/shared/ui/money";
import type { TransferReview } from "../transfer-form.types";

/**
 * What is about to happen, said once and plainly: how much, to whom, and what is
 * left. A description list, so screen readers read each value with its label.
 */
export function TransferSummary({ amount, recipient, balanceAfter }: TransferReview) {
  return (
    <Card className="flex flex-col gap-5 p-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-caption font-medium text-text-muted">Vas a enviar</h2>
        <Money amount={amount} className="text-display" />
      </div>
      <dl className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <dt className="text-caption text-text-muted">Para</dt>
          <dd className="flex items-center gap-3">
            <span aria-hidden="true" className="contents">
              <Avatar name={recipient.name} />
            </span>
            <span className="flex flex-col">
              <span className="font-medium">{recipient.name}</span>
              <span className="text-caption text-text-muted">
                {maskIdentifier(recipient.identifier)}
              </span>
            </span>
          </dd>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <dt className="text-caption text-text-muted">Comisión</dt>
          <dd>
            <Money amount={0 as TransferReview["amount"]} />
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-caption text-text-muted">Tu saldo después del envío</dt>
          <dd>
            <Money amount={balanceAfter} />
          </dd>
        </div>
      </dl>
    </Card>
  );
}
