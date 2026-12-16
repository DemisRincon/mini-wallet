import "server-only";
import { parseTransferId } from "@/domain/shared/ids";
import { getServices } from "@/server/container";
import { verifySession } from "@/server/dal";
import { toContactDto } from "@/server/http/serialize";
import type { TransferReceiptData } from "./receipt.types";

/**
 * The receipt of one of the signed-in person's transfers, or null. A folio that is
 * malformed, unknown or someone else's gives the same null, so the page cannot be
 * used to probe which folios exist (ADR-022).
 */
export async function getTransferReceipt(rawId: string): Promise<TransferReceiptData | null> {
  const { userId } = await verifySession();
  const id = parseTransferId(rawId);
  if (!id.ok) return null;
  const record = await getServices().transfers.receipt(userId, id.value);
  if (!record) return null;
  return {
    transactionId: record.transactionId,
    status: record.status,
    amount: record.amount,
    recipient: toContactDto(record.recipient),
    createdAt: record.createdAt,
    balanceAfter: record.balanceAfter,
  };
}
