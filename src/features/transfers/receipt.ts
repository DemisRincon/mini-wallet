import { formatMXN } from "@/domain/money/money";
import { formatDateTime } from "@/shared/lib/dates";
import { maskIdentifier } from "@/shared/lib/identifier-mask";
import type { TransferReceiptData } from "@/server/queries/receipt.types";

/**
 * The text that is shared or copied. The identifier stays masked (ADR-022, G6): a
 * receipt sent over chat must not leak the recipient's phone or email. The balance is
 * left out on purpose: it is the sender's private information, not part of the proof.
 */
export function receiptShareText(receipt: TransferReceiptData): string {
  return [
    "Comprobante de envío · Mini Wallet",
    `Monto: ${formatMXN(receipt.amount)}`,
    `Para: ${receipt.recipient.name} (${maskIdentifier(receipt.recipient.identifier)})`,
    `Fecha: ${formatDateTime(new Date(receipt.createdAt))}`,
    `Folio: ${receipt.transactionId}`,
  ].join("\n");
}
