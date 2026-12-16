import type { ApiFailure } from "@/shared/api/client.types";
import type { SubmissionAction, SubmissionFailure, SubmissionState } from "./submission.types";

export const INITIAL_SUBMISSION: SubmissionState = { status: "idle" };

/** Failures after which sending again, with the same key, is safe and useful. */
const RESENDABLE = new Set<SubmissionFailure["kind"]>(["network", "not_completed"]);

export const canResend = (state: SubmissionState) =>
  state.status === "idle" || (state.status === "failed" && RESENDABLE.has(state.failure.kind));

export const canVerify = (state: SubmissionState) =>
  state.status === "failed" && state.failure.kind === "timeout";

/**
 * The submission as a state machine. Transitions that make no sense are ignored, not
 * thrown: a second click while sending, or a late "slow" tick after the answer arrived,
 * leave the state as it is. This is what stops a double send at the UI level; the
 * idempotency key stops it at the server (ADR-012).
 */
export function submissionReducer(
  state: SubmissionState,
  action: SubmissionAction,
): SubmissionState {
  switch (action.type) {
    case "submit":
      return canResend(state) ? { status: "submitting", slow: false } : state;
    case "verify":
      return canVerify(state) ? { status: "verifying" } : state;
    case "slow":
      return state.status === "submitting" ? { status: "submitting", slow: true } : state;
    case "succeeded":
      return state.status === "submitting" || state.status === "verifying"
        ? { status: "succeeded", transfer: action.transfer }
        : state;
    case "failed":
      return state.status === "submitting" || state.status === "verifying"
        ? { status: "failed", failure: action.failure }
        : state;
  }
}

/** Short enough to read over the phone, long enough to find the request in the logs. */
export const supportCode = (id: string) => id.replaceAll("-", "").slice(0, 8).toUpperCase();

/**
 * Turns an API failure into what the person can do next. Exhaustive over every
 * problem code (ADR-013), so a new code on the server fails the build here.
 */
export function classifySubmissionFailure(failure: ApiFailure, key: string): SubmissionFailure {
  switch (failure.code) {
    case "NETWORK_ERROR":
    case "SERVICE_UNAVAILABLE":
    case "RATE_LIMITED":
      return { kind: "network" };
    case "INSUFFICIENT_FUNDS":
      return { kind: "insufficient_funds" };
    case "TIMEOUT":
      return { kind: "timeout" };
    case "UNAUTHORIZED":
      return { kind: "session_expired" };
    case "BUSINESS_RULE":
    case "VALIDATION_ERROR":
      return {
        kind: "rejected",
        messages: failure.errors?.map((e) => e.message) ?? [failure.title],
      };
    case "RECIPIENT_NOT_FOUND":
      return { kind: "rejected", messages: ["Ya no encontramos a esa persona en tus contactos."] };
    case "UNKNOWN":
    case "UNEXPECTED":
    case "IDEMPOTENCY_KEY_REUSED":
    case "NOT_FOUND":
    case "INVALID_CURSOR":
    case "FORBIDDEN_ORIGIN":
    case "SELF_CONTACT":
    case "CONTACT_EXISTS":
      return { kind: "unknown", supportCode: supportCode(failure.requestId ?? key) };
  }
}
