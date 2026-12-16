import type { Recovery } from "./transfer.types";

/** Ways a valid transfer can still fail once sent: the challenge's error scenarios. */
export const TRANSFER_FAILURES = [
  "NETWORK_ERROR",
  "INSUFFICIENT_FUNDS",
  "TIMEOUT",
  "UNKNOWN",
] as const;
export type TransferFailure = (typeof TRANSFER_FAILURES)[number];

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
