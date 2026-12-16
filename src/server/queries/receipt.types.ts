import type { Cents } from "@/domain/money/money.types";
import type { ContactDto } from "@/features/contacts/contracts";

/** What a receipt shows. The idempotency key stays on the server: the page does not need it. */
export type TransferReceiptData = {
  /** The folio. */
  transactionId: string;
  status: "completed";
  amount: Cents;
  recipient: ContactDto;
  createdAt: string;
  /** The sender's balance right after this transfer. */
  balanceAfter: Cents;
};
