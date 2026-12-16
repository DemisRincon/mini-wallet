import type { Contact } from "../contact.types";
import type { Cents } from "../money/money.types";
import type { User } from "../user.types";
import type { Brand } from "../shared/brand.types";
import type { UserId } from "../shared/ids.types";

/** Business rules a transfer must satisfy before it is sent (client and server, ADR-003). */
export type TransferRuleViolation =
  | "RECIPIENT_REQUIRED"
  | "SELF_TRANSFER"
  | "AMOUNT_NOT_POSITIVE"
  | "AMOUNT_ABOVE_LIMIT"
  | "INSUFFICIENT_BALANCE";

/** What the person can do next. Decided in the domain so every screen agrees. */
export type Recovery = "retry" | "edit-amount" | "verify-status" | "contact-support";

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
