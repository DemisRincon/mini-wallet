import type { Cents } from "@/domain/money/money.types";
import type { ContactId, TransferId, UserId } from "@/domain/shared/ids.types";
import type { LoginError } from "@/server/services/auth.types";
import type { ProblemCode } from "@/shared/api/problem";

/**
 * What can be audited. Only internal ids, amounts and codes: never an email, a phone,
 * a name or a token (ADR-022, G8). A person who did not sign in is a `subject`, a keyed
 * pseudonym of what they typed, so repeated attempts can be linked without storing it;
 * null when the server has no secret to key it with.
 */
export type AuditEvent =
  | { type: "auth.login_succeeded"; userId: UserId }
  | { type: "auth.login_failed"; reason: LoginError | "UNEXPECTED"; subject: string | null }
  | { type: "auth.login_blocked"; subject: string | null }
  | { type: "auth.logout"; userId: UserId | null }
  | {
      type: "transfer.completed";
      userId: UserId;
      transferId: TransferId;
      amount: Cents;
      replayed: boolean;
      /** The money moved, but the answer was late on purpose (timeout scenario). */
      late: boolean;
    }
  | { type: "transfer.failed"; userId: UserId; amount: Cents | null; code: ProblemCode }
  | { type: "contact.added"; userId: UserId; contactId: ContactId }
  | { type: "contact.rejected"; userId: UserId; code: ProblemCode }
  | { type: "rate_limited"; userId: UserId; limit: string };

export type AuditEntry = AuditEvent & {
  /** ISO 8601, UTC. */
  at: string;
  /** Joins the entry with the response's `x-request-id`; null for Server Actions. */
  requestId: string | null;
};
