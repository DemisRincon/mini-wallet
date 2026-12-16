import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import type { Cents } from "@/domain/money/money.types";
import type { TransferReceiptData } from "@/server/queries/receipt.types";
import { expectNoAxeViolations } from "@/test/axe";
import { TransferReceipt } from "./transfer-receipt";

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

const valueOf = (label: string) => screen.getByText(label).nextElementSibling;

describe("TransferReceipt", () => {
  it("shows amount, masked recipient, date, folio, status and balance", async () => {
    const { container } = render(<TransferReceipt {...RECEIPT} />);
    expect(screen.getByText("$1,250.50")).toBeInTheDocument();
    expect(screen.getByText("Carlos Méndez")).toBeInTheDocument();
    expect(valueOf("Para")).toHaveTextContent("55 •••• 1234");
    expect(container).not.toHaveTextContent("5578901234");
    expect(valueOf("Fecha y hora")).toHaveTextContent("16 de diciembre de 2026, 10:30");
    expect(valueOf("Folio")).toHaveTextContent("tr_0123456789abcdef");
    expect(valueOf("Estado")).toHaveTextContent("Completada");
    expect(valueOf("Tu saldo después del envío")).toHaveTextContent("$11,230.00");
    expect(screen.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/home");
    expect(screen.getByRole("button", { name: "Compartir comprobante" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
