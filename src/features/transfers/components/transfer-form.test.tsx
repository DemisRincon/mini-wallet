import { beforeEach, describe, expect, it } from "@jest/globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Cents } from "@/domain/money/money.types";
import type { UserId } from "@/domain/shared/ids.types";
import { expectNoAxeViolations } from "@/test/axe";
import { TransferDraftProvider } from "../draft/transfer-draft-provider";
import { DRAFT_STORAGE_KEY } from "../draft/transfer-draft-store";
import { TransferForm } from "./transfer-form";

const BALANCE = 100_000 as Cents; // $1,000.00

function renderForm() {
  const user = userEvent.setup();
  const view = render(
    <TransferDraftProvider ownerId="usr_demo">
      <TransferForm senderId={"usr_demo" as UserId} balance={BALANCE} />
    </TransferDraftProvider>,
  );
  const amount = screen.getByRole("textbox", { name: "¿Cuánto quieres enviar?" });
  return { user, amount, ...view };
}

beforeEach(() => sessionStorage.clear());

describe("TransferForm — amount step", () => {
  it("shows the available balance next to the amount", async () => {
    const { amount, container } = renderForm();
    expect(amount).toHaveAccessibleDescription("Saldo disponible: $1,000.00");
    await expectNoAxeViolations(container);
  });

  it("warns while typing when the amount is more than the balance", async () => {
    const { user, amount } = renderForm();
    await user.type(amount, "1000.01");
    expect(amount).toHaveAccessibleDescription(
      expect.stringContaining("No tienes saldo suficiente para este envío."),
    );
    expect(amount).toBeInvalid();
  });

  it("accepts exactly the whole balance", async () => {
    const { user, amount } = renderForm();
    await user.type(amount, "1000");
    await user.tab();
    expect(amount).toBeValid();
    expect(amount).toHaveValue("1,000");
  });

  it("asks for more than $0 only after leaving the field", async () => {
    const { user, amount } = renderForm();
    await user.type(amount, "0");
    expect(amount).toBeValid();
    await user.tab();
    expect(amount).toHaveAccessibleDescription(
      expect.stringContaining("El monto debe ser mayor a $0.00."),
    );
  });

  it("does not scold an empty field the person only passed through", async () => {
    const { user, amount } = renderForm();
    await user.click(amount);
    await user.tab();
    // Native validity would flag the empty required field; what matters is no message.
    expect(amount).not.toHaveAttribute("aria-invalid", "true");
    expect(amount).toHaveAccessibleDescription("Saldo disponible: $1,000.00");
  });

  it("keeps the amount in the draft, so it survives a reload", async () => {
    const { user, amount } = renderForm();
    await user.type(amount, "250.5");
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? "{}");
    expect(saved.state).toMatchObject({ ownerId: "usr_demo", amount: "250.5" });
  });

  it("restores a saved amount", async () => {
    sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        state: { ownerId: "usr_demo", amount: "1234.5", contactId: null, idempotencyKey: "k" },
        version: 1,
      }),
    );
    const { amount } = renderForm();
    await waitFor(() => expect(amount).toHaveValue("1,234.5"));
  });
});
