import { CircleCheck } from "lucide-react";
import type { TransferReceiptData } from "@/server/queries/receipt.types";
import { formatDateTime } from "@/shared/lib/dates";
import { maskIdentifier } from "@/shared/lib/identifier-mask";
import { ButtonLink } from "@/shared/ui/button-link";
import { Card } from "@/shared/ui/card";
import { Money } from "@/shared/ui/money";
import { StatusPill } from "@/shared/ui/status-pill";
import { receiptShareText } from "../receipt";
import { ShareReceiptButton } from "./share-receipt-button";

/**
 * Proof of a completed transfer, rendered on the server from the stored record, so
 * reloading it or opening it later always shows the same thing. The recipient's
 * identifier is masked (ADR-022, G6).
 */
export function TransferReceipt(receipt: TransferReceiptData) {
  const { amount, recipient, createdAt, transactionId, balanceAfter, status } = receipt;
  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col gap-5 p-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <CircleCheck aria-hidden="true" className="size-12 text-success" />
          <h2 className="text-caption font-medium text-text-muted">Enviaste</h2>
          <Money amount={amount} className="text-display" />
          <p>
            a <span className="font-medium">{recipient.name}</span>
          </p>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 text-body">
          <dt className="text-text-muted">Para</dt>
          <dd className="text-right">{maskIdentifier(recipient.identifier)}</dd>
          <dt className="text-text-muted">Fecha y hora</dt>
          <dd className="text-right">
            <time dateTime={createdAt}>{formatDateTime(new Date(createdAt))}</time>
          </dd>
          <dt className="text-text-muted">Folio</dt>
          <dd className="text-right font-mono text-caption break-all">{transactionId}</dd>
          <dt className="text-text-muted">Estado</dt>
          <dd className="text-right">
            <StatusPill status={status} />
          </dd>
          <dt className="text-text-muted">Tu saldo después del envío</dt>
          <dd className="text-right">
            <Money amount={balanceAfter} />
          </dd>
        </dl>
      </Card>
      <ShareReceiptButton text={receiptShareText(receipt)} />
      <ButtonLink href="/home" size="lg" fullWidth>
        Volver al inicio
      </ButtonLink>
    </div>
  );
}
