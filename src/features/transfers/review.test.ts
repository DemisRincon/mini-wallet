import { describe, expect, it } from "@jest/globals";
import type { Cents } from "@/domain/money/money.types";
import type { UserId } from "@/domain/shared/ids.types";
import type { TransferFormData } from "@/server/queries/transfer.types";
import { buildReview } from "./review";

const luis = {
  id: "ct_demo_1",
  name: "Luis Pérez",
  identifier: { kind: "phone", value: "5534567890" },
} as const;
const data: TransferFormData = {
  senderId: "usr_demo" as UserId,
  balance: 100_000 as Cents,
  contacts: [luis],
};

describe("buildReview", () => {
  it("returns amount, recipient and the balance after the transfer", () => {
    expect(buildReview(data, { amount: "250.50", contactId: "ct_demo_1" })).toEqual({
      amount: 25_050,
      recipient: luis,
      balanceAfter: 74_950,
    });
  });

  it("allows sending the whole balance", () => {
    expect(buildReview(data, { amount: "1000", contactId: "ct_demo_1" })?.balanceAfter).toBe(0);
  });

  it("refuses an empty or incomplete draft", () => {
    expect(buildReview(data, { amount: "", contactId: null })).toBeNull();
    expect(buildReview(data, { amount: "10", contactId: null })).toBeNull();
  });

  it("refuses a contact that is gone", () => {
    expect(buildReview(data, { amount: "10", contactId: "ct_demo_9" })).toBeNull();
  });

  it("refuses a draft the current balance no longer covers", () => {
    expect(
      buildReview({ ...data, balance: 500 as Cents }, { amount: "10", contactId: "ct_demo_1" }),
    ).toBeNull();
  });
});
