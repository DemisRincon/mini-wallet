import type { Contact } from "../contact.types";
import type { Cents } from "../money/money";
import type { Brand } from "../shared/brand.types";
import type { UserId } from "../shared/ids";
import { err, ok, type Result } from "../shared/result";
import type { User } from "../user.types";
import type { TransferRuleViolation } from "./errors";

/** Maximum amount per transfer: $50,000.00 MXN. A demo value, not a regulatory one (ADR-020, S9). */
export const TRANSFER_LIMIT = 5_000_000 as Cents;

/** What the person has filled in so far. The amount was already parsed (`parseAmount`). */
export type TransferDraft = {
  readonly sender: User;
  readonly balance: Cents;
  readonly recipient: Contact | null;
  readonly amount: Cents;
};

/** Proof that every rule passed: only `validateTransfer` can produce one. */
export type ValidTransfer = Brand<
  { readonly senderId: UserId; readonly recipient: Contact; readonly amount: Cents },
  "ValidTransfer"
>;

/** A rule returns the violation it detects, or null when the draft satisfies it. */
export type TransferRule = (draft: TransferDraft) => TransferRuleViolation | null;

const recipientRequired: TransferRule = ({ recipient }) =>
  recipient === null ? "RECIPIENT_REQUIRED" : null;

const notToYourself: TransferRule = ({ sender, recipient }) =>
  recipient?.userId === sender.id ? "SELF_TRANSFER" : null;

const amountPositive: TransferRule = ({ amount }) => (amount > 0 ? null : "AMOUNT_NOT_POSITIVE");

const withinLimit: TransferRule = ({ amount }) =>
  amount > TRANSFER_LIMIT ? "AMOUNT_ABOVE_LIMIT" : null;

const enoughBalance: TransferRule = ({ amount, balance }) =>
  amount > balance ? "INSUFFICIENT_BALANCE" : null;

/**
 * The rules, in the order their messages are shown. Adding a rule (a daily limit, a
 * fee check) is one more function in this list.
 */
export const transferRules: readonly TransferRule[] = [
  recipientRequired,
  notToYourself,
  amountPositive,
  withinLimit,
  enoughBalance,
];

/**
 * Pure and shared by the form and the API (ADR-003): the client gives instant feedback
 * and the server re-checks, because the client can never be trusted with money.
 * Returns every violation at once so the form can show them all.
 */
export function validateTransfer(
  draft: TransferDraft,
  rules: readonly TransferRule[] = transferRules,
): Result<ValidTransfer, TransferRuleViolation[]> {
  const violations = rules
    .map((rule) => rule(draft))
    .filter((violation): violation is TransferRuleViolation => violation !== null);

  if (violations.length > 0) return err(violations);
  // Holds even with a custom rule list: a transfer without a recipient is never valid.
  if (draft.recipient === null) return err(["RECIPIENT_REQUIRED"]);

  return ok({
    senderId: draft.sender.id,
    recipient: draft.recipient,
    amount: draft.amount,
  } as ValidTransfer);
}
