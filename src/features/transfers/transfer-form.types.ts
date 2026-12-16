import type { AmountError, Cents } from "@/domain/money/money.types";
import type { ContactId, UserId } from "@/domain/shared/ids.types";
import type { TransferRuleViolation } from "@/domain/transfer/transfer.types";

/** What the form knows: the draft (raw text, contact id) and the server's balance. */
export type TransferFormInput = {
  senderId: UserId;
  balance: Cents;
  /** Raw amount as typed, without grouping. */
  amount: string;
  contactId: string | null;
};

export type AmountProblem = AmountError | TransferRuleViolation;

/** One message per field, with the code behind it so the UI can decide when to show it. */
export type FieldProblem<C> = { code: C; message: string };

export type TransferFormCheck =
  | { ok: true; amount: Cents; contactId: ContactId }
  | {
      ok: false;
      amount?: FieldProblem<AmountProblem>;
      recipient?: FieldProblem<TransferRuleViolation>;
    };
