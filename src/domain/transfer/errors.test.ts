import { describe, expect, it } from "@jest/globals";
import {
  amountErrorMessages,
  transferFailureMessages,
  transferViolationMessages,
} from "../messages";
import { TRANSFER_FAILURES, recoveryFor } from "./errors";

describe("transfer failures (the server scenarios of the challenge)", () => {
  it.each([
    ["NETWORK_ERROR", "retry"],
    ["INSUFFICIENT_FUNDS", "edit-amount"],
    ["TIMEOUT", "verify-status"], // never retry blindly: the first request may have succeeded
    ["UNKNOWN", "contact-support"],
  ] as const)("%s is recovered with %s", (failure, recovery) => {
    expect(recoveryFor(failure)).toBe(recovery);
  });

  it("lists the four failure scenarios", () => {
    expect(TRANSFER_FAILURES).toEqual([
      "NETWORK_ERROR",
      "INSUFFICIENT_FUNDS",
      "TIMEOUT",
      "UNKNOWN",
    ]);
  });
});

describe("Spanish messages", () => {
  it("has a complete sentence for every amount error, violation and failure", () => {
    for (const message of [
      ...Object.values(amountErrorMessages),
      ...Object.values(transferViolationMessages),
      ...Object.values(transferFailureMessages),
    ]) {
      expect(message.trim()).not.toBe("");
      expect(message).toMatch(/[.!?]$/);
    }
  });

  it("states the per-transfer limit in pesos", () => {
    expect(transferViolationMessages.AMOUNT_ABOVE_LIMIT).toContain("$50,000.00");
  });
});
