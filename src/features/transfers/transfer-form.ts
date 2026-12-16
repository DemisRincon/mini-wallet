import { amountErrorMessages, transferViolationMessages } from "@/domain/messages";
import { parseAmount } from "@/domain/money/money";
import type { Cents } from "@/domain/money/money.types";
import { parseContactId } from "@/domain/shared/ids";
import { validateTransfer } from "@/domain/transfer/rules";
import type { TransferRuleViolation } from "@/domain/transfer/transfer.types";
import type { AmountProblem, TransferFormCheck, TransferFormInput } from "./transfer-form.types";

const AMOUNT_VIOLATIONS: ReadonlySet<TransferRuleViolation> = new Set([
  "AMOUNT_NOT_POSITIVE",
  "AMOUNT_ABOVE_LIMIT",
  "INSUFFICIENT_BALANCE",
]);

/**
 * Problems that only grow as the person keeps typing; showing them at once saves a
 * wasted step. The rest ("required", "must be more than $0") wait for blur or submit,
 * so nobody is scolded for a field they have not finished (same rule as login).
 */
const LIVE_AMOUNT_PROBLEMS: ReadonlySet<AmountProblem> = new Set([
  "AMOUNT_ABOVE_LIMIT",
  "INSUFFICIENT_BALANCE",
  "AMOUNT_TOO_LARGE",
]);

/**
 * Runs the domain rules (ADR-003) over the form and splits the result per field.
 * The browser only knows the contact's id; the server re-checks everything with
 * the full contact and the current balance.
 */
export function checkTransferForm(input: TransferFormInput): TransferFormCheck {
  const parsed = parseAmount(input.amount);
  const contactId = input.contactId === null ? null : parseContactId(input.contactId);
  const recipient = contactId?.ok ? { id: contactId.value } : null;

  const result = validateTransfer({
    sender: { id: input.senderId },
    balance: input.balance,
    recipient,
    amount: parsed.ok ? parsed.value : (0 as Cents),
  });
  if (parsed.ok && result.ok) {
    return { ok: true, amount: result.value.amount, contactId: result.value.recipient.id };
  }

  const violations = result.ok ? [] : result.error;
  const amountCode: AmountProblem | undefined = parsed.ok
    ? violations.find((v) => AMOUNT_VIOLATIONS.has(v))
    : parsed.error;
  const recipientCode = violations.find((v) => !AMOUNT_VIOLATIONS.has(v));

  return {
    ok: false,
    amount: amountCode && {
      code: amountCode,
      message: parsed.ok
        ? transferViolationMessages[amountCode as TransferRuleViolation]
        : amountErrorMessages[parsed.error],
    },
    recipient: recipientCode && {
      code: recipientCode,
      message: transferViolationMessages[recipientCode],
    },
  };
}

/** Whether the amount's problem should be on screen now (see LIVE_AMOUNT_PROBLEMS). */
export function shouldShowAmountProblem(code: AmountProblem, touched: boolean): boolean {
  return touched || LIVE_AMOUNT_PROBLEMS.has(code);
}
