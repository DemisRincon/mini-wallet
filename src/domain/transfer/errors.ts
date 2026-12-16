/** Business rules a transfer must satisfy before it is sent (client and server, ADR-003). */
export type TransferRuleViolation =
  | "RECIPIENT_REQUIRED"
  | "SELF_TRANSFER"
  | "AMOUNT_NOT_POSITIVE"
  | "AMOUNT_ABOVE_LIMIT"
  | "INSUFFICIENT_BALANCE";

/** Ways a valid transfer can still fail once sent: the challenge's error scenarios. */
export const TRANSFER_FAILURES = [
  "NETWORK_ERROR",
  "INSUFFICIENT_FUNDS",
  "TIMEOUT",
  "UNKNOWN",
] as const;
export type TransferFailure = (typeof TRANSFER_FAILURES)[number];

/** What the person can do next. Decided in the domain so every screen agrees. */
export type Recovery = "retry" | "edit-amount" | "verify-status" | "contact-support";

const RECOVERY: Record<TransferFailure, Recovery> = {
  // Safe to repeat: retries reuse the same idempotency key (ADR-012).
  NETWORK_ERROR: "retry",
  // The balance changed on the server; only a smaller amount can succeed.
  INSUFFICIENT_FUNDS: "edit-amount",
  // The first request may have gone through: check before offering a retry.
  TIMEOUT: "verify-status",
  // Nothing actionable for the person; show a support code (requestId).
  UNKNOWN: "contact-support",
};

export const recoveryFor = (failure: TransferFailure): Recovery => RECOVERY[failure];
