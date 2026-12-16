import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import type { Cents } from "@/domain/money/money.types";
import type { UserId } from "@/domain/shared/ids.types";
import { ok } from "@/domain/shared/result";
import type { TransferFormData } from "@/server/queries/transfer.types";
import { expectNoAxeViolations } from "@/test/axe";
import { TransferDraftProvider } from "../draft/transfer-draft-provider";
import { DRAFT_STORAGE_KEY } from "../draft/transfer-draft-store";
import type * as Review from "./transfer-review";

const replace = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: jest.fn() }) }));
const sendTransfer = jest.fn<(request: unknown) => Promise<unknown>>();
jest.mock("../api", () => ({
  sendTransfer: (r: never) => sendTransfer(r),
  getTransferStatus: jest.fn(),
}));

// Loaded after the mock: jest.mock is not hoisted above static imports here.
let TransferReview: typeof Review.TransferReview;
beforeAll(async () => {
  ({ TransferReview } = await import("./transfer-review"));
});
beforeEach(() => {
  sessionStorage.clear();
  replace.mockReset();
  sendTransfer.mockReset();
});

const DATA: TransferFormData = {
  senderId: "usr_demo" as UserId,
  balance: 100_000 as Cents,
  contacts: [
    { id: "ct_demo_1", name: "Luis Pérez", identifier: { kind: "phone", value: "5534567890" } },
  ],
};

const KEY = "0b5c1f7e-4d2a-4c3b-9e8f-1a2b3c4d5e6f";

function saveDraft(amount: string, contactId: string | null) {
  sessionStorage.setItem(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      state: { ownerId: "usr_demo", amount, contactId, idempotencyKey: KEY },
      version: 1,
    }),
  );
}

const renderReview = (data = DATA) =>
  render(
    <TransferDraftProvider ownerId="usr_demo">
      <TransferReview {...data} />
    </TransferDraftProvider>,
  );

describe("TransferReview", () => {
  it("summarizes amount, recipient, fee and the balance left", async () => {
    saveDraft("250.50", "ct_demo_1");
    const { container } = renderReview();
    await screen.findByText("Vas a enviar");
    expect(screen.getByText("$250.50")).toBeInTheDocument();
    expect(screen.getByText("Luis Pérez")).toBeInTheDocument();
    expect(screen.getByText("55 •••• 7890")).toBeInTheDocument();
    expect(screen.getByText("Comisión").nextElementSibling).toHaveTextContent("$0.00");
    expect(screen.getByText("Tu saldo después del envío").nextElementSibling).toHaveTextContent(
      "$749.50",
    );
    expect(screen.getByRole("link", { name: "Editar datos" })).toHaveAttribute("href", "/transfer");
    expect(replace).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
  });

  it("sends a direct visit without a draft back to step 1", async () => {
    renderReview();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/transfer"));
    expect(screen.getByText("Cargando resumen…")).toBeInTheDocument();
  });

  it("sends the person back when the balance no longer covers the draft", async () => {
    saveDraft("250.50", "ct_demo_1");
    renderReview({ ...DATA, balance: 100 as Cents });
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/transfer"));
  });

  it("sends with the draft's key, forgets the draft and replaces the page with the receipt", async () => {
    saveDraft("250.50", "ct_demo_1");
    sendTransfer.mockResolvedValue(ok({ transactionId: "tr_1" }));
    renderReview();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Enviar $250.50" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/transfer/receipt/tr_1"));
    expect(sendTransfer).toHaveBeenCalledWith({ key: KEY, contactId: "ct_demo_1", amount: 25_050 });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Envío realizado. Abriendo tu comprobante…",
    );
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? "{}");
    expect(saved.state).toMatchObject({ amount: "", contactId: null });
    expect(saved.state.idempotencyKey).not.toBe(KEY);
    // Forgetting the draft must not bounce the page back to step 1.
    expect(replace).not.toHaveBeenCalledWith("/transfer");
  });
});

describe("TransferReview — coming back to a page Next kept in <Activity>", () => {
  it("starts a fresh attempt with the current draft, not the last one's outcome", async () => {
    saveDraft("250.50", "ct_demo_1");
    sendTransfer.mockResolvedValue(ok({ transactionId: "tr_1" }));
    const user = userEvent.setup();
    const page = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <TransferDraftProvider ownerId="usr_demo">
          <TransferReview {...DATA} />
        </TransferDraftProvider>
      </Activity>
    );
    const { rerender } = render(page("visible"));
    await user.click(await screen.findByRole("button", { name: "Enviar $250.50" }));
    await screen.findByText("Envío realizado. Abriendo tu comprobante…");

    // Meanwhile, in step 1, the person prepares a second transfer.
    rerender(page("hidden"));
    saveDraft("100", "ct_demo_1");
    replace.mockReset();
    rerender(page("visible"));

    expect(await screen.findByRole("button", { name: "Enviar $100.00" })).toBeInTheDocument();
    expect(screen.queryByText("Envío realizado. Abriendo tu comprobante…")).not.toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
