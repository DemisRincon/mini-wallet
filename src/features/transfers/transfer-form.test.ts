import { describe, expect, it } from "@jest/globals";
import type { Cents } from "@/domain/money/money.types";
import type { UserId } from "@/domain/shared/ids.types";
import { TRANSFER_LIMIT } from "@/domain/transfer/rules";
import { checkTransferForm, shouldShowAmountProblem } from "./transfer-form";
import type { TransferFormInput } from "./transfer-form.types";

const input = (overrides: Partial<TransferFormInput> = {}): TransferFormInput => ({
  senderId: "usr_demo" as UserId,
  balance: 100_000 as Cents,
  amount: "250.50",
  contactId: "ct_demo_1",
  ...overrides,
});

describe("checkTransferForm — the three rules of the challenge, in the form", () => {
  it("accepts a valid draft and returns the parsed amount and contact", () => {
    expect(checkTransferForm(input())).toEqual({
      ok: true,
      amount: 25_050,
      contactId: "ct_demo_1",
    });
  });

  it("amount must be greater than zero", () => {
    expect(checkTransferForm(input({ amount: "0" }))).toEqual({
      ok: false,
      amount: { code: "AMOUNT_NOT_POSITIVE", message: "El monto debe ser mayor a $0.00." },
    });
  });

  it("amount must not exceed the balance (spending it all is fine)", () => {
    expect(checkTransferForm(input({ amount: "1000" })).ok).toBe(true);
    expect(checkTransferForm(input({ amount: "1000.01" }))).toMatchObject({
      amount: { code: "INSUFFICIENT_BALANCE" },
    });
  });

  it("recipient is required", () => {
    expect(checkTransferForm(input({ contactId: null }))).toEqual({
      ok: false,
      recipient: {
        code: "RECIPIENT_REQUIRED",
        message: "Elige a quién le vas a enviar dinero.",
      },
    });
  });
});

describe("checkTransferForm — reporting per field", () => {
  it("reports the amount format before any rule", () => {
    expect(checkTransferForm(input({ amount: "" }))).toMatchObject({
      amount: { code: "AMOUNT_REQUIRED", message: "Ingresa el monto que quieres enviar." },
    });
  });

  it("reports the amount and the recipient at the same time", () => {
    expect(checkTransferForm(input({ amount: "", contactId: null }))).toMatchObject({
      amount: { code: "AMOUNT_REQUIRED" },
      recipient: { code: "RECIPIENT_REQUIRED" },
    });
  });

  it("applies the per-transfer limit", () => {
    const rich = input({ balance: (TRANSFER_LIMIT * 2) as Cents, amount: "50000.01" });
    expect(checkTransferForm(rich)).toMatchObject({ amount: { code: "AMOUNT_ABOVE_LIMIT" } });
  });

  it("treats a malformed contact id as no recipient", () => {
    expect(checkTransferForm(input({ contactId: "" }))).toMatchObject({
      recipient: { code: "RECIPIENT_REQUIRED" },
    });
  });
});

describe("shouldShowAmountProblem", () => {
  it("shows problems that only grow while typing at once", () => {
    expect(shouldShowAmountProblem("INSUFFICIENT_BALANCE", false)).toBe(true);
    expect(shouldShowAmountProblem("AMOUNT_ABOVE_LIMIT", false)).toBe(true);
  });

  it("waits for blur or submit for the rest", () => {
    expect(shouldShowAmountProblem("AMOUNT_REQUIRED", false)).toBe(false);
    expect(shouldShowAmountProblem("AMOUNT_NOT_POSITIVE", false)).toBe(false);
    expect(shouldShowAmountProblem("AMOUNT_NOT_POSITIVE", true)).toBe(true);
  });
});
