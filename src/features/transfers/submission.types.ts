import type { Cents } from "@/domain/money/money.types";
import type { Scenario, TransferDto } from "./contracts";

/** What the reviewer picks on step 2: one outcome, or the random draw (ADR-035). */
export type ScenarioChoice = Scenario | "random";

/** What is sent: the draft's key plus the amount in cents and the contact's id. */
export type TransferRequest = { key: string; contactId: string; amount: Cents };

/**
 * Why a transfer did not finish, by what the person can do next. The UI switches on
 * `kind` exhaustively (Fase 8): adding a kind fails the build until it has a screen.
 */
export type SubmissionFailure =
  /** Nothing reached the server or it could not answer: retry with the same key. */
  | { kind: "network" }
  /** The bank said no: not enough money. Edit the amount. */
  | { kind: "insufficient_funds" }
  /** No answer in time: the money may have moved. Check before retrying. */
  | { kind: "timeout" }
  /** Checked after a timeout: it did not go through, so retrying is safe. */
  | { kind: "not_completed" }
  /** The server's rules refused it (limit, recipient gone). Edit the data. */
  | { kind: "rejected"; messages: string[] }
  /** The session ended: sign in again. */
  | { kind: "session_expired" }
  /** Anything else. The code lets support find the request in the logs. */
  | { kind: "unknown"; supportCode: string };

export type SubmissionState =
  | { status: "idle" }
  /** `slow` turns on after a few seconds so the person knows to wait. */
  | { status: "submitting"; slow: boolean }
  | { status: "verifying" }
  | { status: "succeeded"; transfer: TransferDto }
  | { status: "failed"; failure: SubmissionFailure };

export type SubmissionAction =
  | { type: "submit" }
  | { type: "verify" }
  | { type: "slow" }
  | { type: "succeeded"; transfer: TransferDto }
  | { type: "failed"; failure: SubmissionFailure };
