import { describe, expect, it } from "@jest/globals";
import type { Cents } from "@/domain/money/money.types";
import type { TransferReceiptData } from "@/server/queries/receipt.types";
import { receiptShareText } from "./receipt";

const RECEIPT: TransferReceiptData = {
  transactionId: "tr_0123456789abcdef",
  status: "completed",
  amount: 125_050 as Cents,
  recipient: {
    id: "ct_1",
    name: "Carlos Méndez",
    identifier: { kind: "phone", value: "5578901234" },
  },
  createdAt: "2026-12-16T16:30:00.000Z",
  balanceAfter: 1_123_000 as Cents,
};

describe("receiptShareText", () => {
  it("lists amount, masked recipient, date and folio", () => {
    expect(receiptShareText(RECEIPT)).toBe(
      [
        "Comprobante de envío · Mini Wallet",
        "Monto: $1,250.50",
        "Para: Carlos Méndez (55 •••• 1234)",
        "Fecha: 16 de diciembre de 2026, 10:30",
        "Folio: tr_0123456789abcdef",
      ].join("\n"),
    );
  });

  it("never includes the full identifier or the sender's balance", () => {
    const text = receiptShareText(RECEIPT);
    expect(text).not.toContain("5578901234");
    expect(text).not.toContain("11,230");
  });
});
