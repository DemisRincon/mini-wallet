import { describe, expect, it } from "@jest/globals";
import type { ApiFailure } from "@/shared/api/client.types";
import { PROBLEM_CODES } from "@/shared/api/problem";
import type { TransferDto } from "./contracts";
import {
  canResend,
  canVerify,
  classifySubmissionFailure,
  INITIAL_SUBMISSION,
  submissionReducer,
  supportCode,
} from "./submission";
import type { SubmissionFailure, SubmissionState } from "./submission.types";

const KEY = "0b5c1f7e-4d2a-4c3b-9e8f-1a2b3c4d5e6f";
const TRANSFER = { transactionId: "tx_1" } as TransferDto;
const failed = (failure: SubmissionFailure): SubmissionState => ({ status: "failed", failure });
const apiFailure = (code: ApiFailure["code"], extra: Partial<ApiFailure> = {}): ApiFailure => ({
  code,
  title: "Título del servidor",
  status: 500,
  retryable: false,
  ...extra,
});

describe("submissionReducer", () => {
  it("goes idle → submitting → slow → succeeded", () => {
    let state = submissionReducer(INITIAL_SUBMISSION, { type: "submit" });
    expect(state).toEqual({ status: "submitting", slow: false });
    state = submissionReducer(state, { type: "slow" });
    expect(state).toEqual({ status: "submitting", slow: true });
    state = submissionReducer(state, { type: "succeeded", transfer: TRANSFER });
    expect(state).toEqual({ status: "succeeded", transfer: TRANSFER });
  });

  it("ignores a second submit while sending, and anything after success", () => {
    const sending = submissionReducer(INITIAL_SUBMISSION, { type: "submit" });
    expect(submissionReducer(sending, { type: "submit" })).toBe(sending);
    const done: SubmissionState = { status: "succeeded", transfer: TRANSFER };
    expect(submissionReducer(done, { type: "submit" })).toBe(done);
    expect(submissionReducer(done, { type: "slow" })).toBe(done);
    expect(submissionReducer(done, { type: "failed", failure: { kind: "network" } })).toBe(done);
  });

  it("ignores results and ticks that arrive when nothing is in flight", () => {
    expect(submissionReducer(INITIAL_SUBMISSION, { type: "slow" })).toBe(INITIAL_SUBMISSION);
    expect(submissionReducer(INITIAL_SUBMISSION, { type: "succeeded", transfer: TRANSFER })).toBe(
      INITIAL_SUBMISSION,
    );
    expect(
      submissionReducer(INITIAL_SUBMISSION, { type: "failed", failure: { kind: "network" } }),
    ).toBe(INITIAL_SUBMISSION);
  });

  it.each<[SubmissionFailure, boolean, boolean]>([
    [{ kind: "network" }, true, false],
    [{ kind: "not_completed" }, true, false],
    [{ kind: "timeout" }, false, true],
    [{ kind: "insufficient_funds" }, false, false],
    [{ kind: "rejected", messages: [] }, false, false],
    [{ kind: "session_expired" }, false, false],
    [{ kind: "unknown", supportCode: "X" }, false, false],
  ])("after %o: resend %s, verify %s", (failure, resend, verify) => {
    const state = failed(failure);
    expect(canResend(state)).toBe(resend);
    expect(canVerify(state)).toBe(verify);
    expect(submissionReducer(state, { type: "submit" })).toEqual(
      resend ? { status: "submitting", slow: false } : state,
    );
    expect(submissionReducer(state, { type: "verify" })).toEqual(
      verify ? { status: "verifying" } : state,
    );
  });

  it("a timeout must be verified before it can be sent again", () => {
    const verifying = submissionReducer(failed({ kind: "timeout" }), { type: "verify" });
    const notDone = submissionReducer(verifying, {
      type: "failed",
      failure: { kind: "not_completed" },
    });
    expect(submissionReducer(notDone, { type: "submit" })).toEqual({
      status: "submitting",
      slow: false,
    });
  });
});

describe("classifySubmissionFailure", () => {
  it.each<[ApiFailure["code"], SubmissionFailure["kind"]]>([
    ["NETWORK_ERROR", "network"],
    ["SERVICE_UNAVAILABLE", "network"],
    ["RATE_LIMITED", "network"],
    ["INSUFFICIENT_FUNDS", "insufficient_funds"],
    ["TIMEOUT", "timeout"],
    ["UNAUTHORIZED", "session_expired"],
    ["BUSINESS_RULE", "rejected"],
    ["RECIPIENT_NOT_FOUND", "rejected"],
    ["UNKNOWN", "unknown"],
    ["UNEXPECTED", "unknown"],
    ["IDEMPOTENCY_KEY_REUSED", "unknown"],
  ])("%s → %s", (code, kind) => {
    expect(classifySubmissionFailure(apiFailure(code), KEY).kind).toBe(kind);
  });

  it("classifies every problem code", () => {
    for (const code of PROBLEM_CODES) {
      expect(classifySubmissionFailure(apiFailure(code), KEY)).toHaveProperty("kind");
    }
  });

  it("keeps the server's rule messages, or its title when there are none", () => {
    const rules = apiFailure("BUSINESS_RULE", {
      errors: [{ code: "AMOUNT_ABOVE_LIMIT", message: "Supera el límite por envío." }],
    });
    expect(classifySubmissionFailure(rules, KEY)).toEqual({
      kind: "rejected",
      messages: ["Supera el límite por envío."],
    });
    expect(classifySubmissionFailure(apiFailure("VALIDATION_ERROR"), KEY)).toEqual({
      kind: "rejected",
      messages: ["Título del servidor"],
    });
  });

  it("gives a support code from the request id, or the key when there is none", () => {
    const withId = apiFailure("UNKNOWN", { requestId: "a1b2c3d4-0000-4000-8000-000000000000" });
    expect(classifySubmissionFailure(withId, KEY)).toEqual({
      kind: "unknown",
      supportCode: "A1B2C3D4",
    });
    expect(classifySubmissionFailure(apiFailure("UNEXPECTED"), KEY)).toEqual({
      kind: "unknown",
      supportCode: supportCode(KEY),
    });
    expect(supportCode(KEY)).toBe("0B5C1F7E");
  });
});
