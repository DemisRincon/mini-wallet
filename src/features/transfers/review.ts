import { subtract } from "@/domain/money/money";
import type { TransferFormData } from "@/server/queries/transfer.types";
import { checkTransferForm } from "./transfer-form";
import type { TransferReview } from "./transfer-form.types";

/**
 * What the review step shows, or null when the draft cannot be reviewed: empty,
 * pointing to a contact that is gone, or no longer valid because the balance
 * changed since step 1. The review step sends the person back in that case.
 */
export function buildReview(
  { senderId, balance, contacts }: TransferFormData,
  draft: { amount: string; contactId: string | null },
): TransferReview | null {
  const check = checkTransferForm({ senderId, balance, ...draft });
  if (!check.ok) return null;
  const recipient = contacts.find((c) => c.id === check.contactId);
  const balanceAfter = subtract(balance, check.amount);
  if (!recipient || !balanceAfter.ok) return null;
  return { amount: check.amount, recipient, balanceAfter: balanceAfter.value };
}
