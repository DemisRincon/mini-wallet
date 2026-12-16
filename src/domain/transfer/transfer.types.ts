import type { Contact } from "../contact.types";
import type { Cents } from "../money/money.types";
import type { User } from "../user.types";
import type { Brand } from "../shared/brand.types";
import type { ContactId, UserId } from "../shared/ids.types";

/** Business rules a transfer must satisfy before it is sent (client and server, ADR-003). */
export type TransferRuleViolation =
  | "RECIPIENT_REQUIRED"
  | "SELF_TRANSFER"
  | "AMOUNT_NOT_POSITIVE"
  | "AMOUNT_ABOVE_LIMIT"
  | "INSUFFICIENT_BALANCE";

/** What the person can do next. Decided in the domain so every screen agrees. */
export type Recovery = "retry" | "edit-amount" | "verify-status" | "contact-support";

/**
 * The least the rules need to know about a recipient. The server passes the full
 * `Contact`; the browser only knows the contact's id, because the account behind it
 * stays on the server (ADR-007). Rules that need `userId` skip when it is absent,
 * and the server, which has it, always checks them.
 */
export type RecipientRef = { readonly id: ContactId; readonly userId?: UserId };

/** What the person has filled in so far. The amount was already parsed (`parseAmount`). */
export type TransferDraft<R extends RecipientRef = Contact> = {
  /** Only the id is read (self-transfer rule); the server passes the full User. */
  readonly sender: Pick<User, "id">;
  readonly balance: Cents;
  readonly recipient: R | null;
  readonly amount: Cents;
};

/** Proof that every rule passed: only `validateTransfer` can produce one. */
export type ValidTransfer<R extends RecipientRef = Contact> = Brand<
  { readonly senderId: UserId; readonly recipient: R; readonly amount: Cents },
  "ValidTransfer"
>;

/** A rule returns the violation it detects, or null when the draft satisfies it. */
export type TransferRule = (draft: TransferDraft<RecipientRef>) => TransferRuleViolation | null;
