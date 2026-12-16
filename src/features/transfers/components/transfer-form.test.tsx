import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import type { Cents } from "@/domain/money/money.types";
import type { UserId } from "@/domain/shared/ids.types";
import type { ContactDto } from "@/features/contacts/contracts";
import { expectNoAxeViolations } from "@/test/axe";
import { TransferDraftProvider } from "../draft/transfer-draft-provider";
import { DRAFT_STORAGE_KEY } from "../draft/transfer-draft-store";
import type * as Form from "./transfer-form";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: jest.fn() }) }));

// Loaded after the mock: jest.mock is not hoisted above static imports here.
let TransferForm: typeof Form.TransferForm;
beforeAll(async () => {
  ({ TransferForm } = await import("./transfer-form"));
});

const BALANCE = 100_000 as Cents; // $1,000.00
const CONTACTS: ContactDto[] = [
  { id: "ct_demo_1", name: "Luis Pérez", identifier: { kind: "phone", value: "5534567890" } },
  { id: "ct_demo_2", name: "Sofía Ramírez", identifier: { kind: "phone", value: "5545678901" } },
];

function renderForm() {
  const user = userEvent.setup();
  const view = render(
    <TransferDraftProvider ownerId="usr_demo">
      <TransferForm senderId={"usr_demo" as UserId} balance={BALANCE} contacts={CONTACTS} />
    </TransferDraftProvider>,
  );
  const amount = screen.getByRole("textbox", { name: "¿Cuánto quieres enviar?" });
  return { user, amount, ...view };
}

beforeEach(() => {
  sessionStorage.clear();
  push.mockReset();
});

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

  it("keeps the chosen recipient in the draft", async () => {
    const { user } = renderForm();
    await user.click(screen.getByText("Sofía Ramírez"));
    expect(screen.getByRole("radio", { name: /Sofía/ })).toBeChecked();
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? "{}");
    expect(saved.state.contactId).toBe("ct_demo_2");
  });

  it("ignores a saved recipient that no longer exists", async () => {
    sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        state: { ownerId: "usr_demo", amount: "10", contactId: "ct_gone", idempotencyKey: "k" },
        version: 1,
      }),
    );
    const { amount } = renderForm();
    await waitFor(() => expect(amount).toHaveValue("10"));
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
  });
});

describe("TransferForm — continuing", () => {
  it("on an empty form shows every rule and focuses the amount", async () => {
    const { user, amount } = renderForm();
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(amount).toHaveAccessibleDescription(
      expect.stringContaining("Ingresa el monto que quieres enviar."),
    );
    expect(
      screen.getByRole("group", { name: "¿A quién se lo envías?" }),
    ).toHaveAccessibleDescription("Elige a quién le vas a enviar dinero.");
    expect(amount).toHaveFocus();
    expect(push).not.toHaveBeenCalled();
  });

  it("with a valid amount but nobody chosen, focuses the recipients", async () => {
    const { user, amount } = renderForm();
    await user.type(amount, "250");
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(screen.getByRole("group", { name: "¿A quién se lo envías?" })).toHaveFocus();
  });

  it("goes to the review with a valid draft, also with Enter", async () => {
    const { user, amount } = renderForm();
    await user.click(screen.getByText("Luis Pérez"));
    await user.type(amount, "250{Enter}");
    expect(push).toHaveBeenCalledWith("/transfer/review");
  });

  it("cancel forgets the draft and goes home", async () => {
    const { user, amount } = renderForm();
    await user.type(amount, "250");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(push).toHaveBeenCalledWith("/home");
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? "{}");
    expect(saved.state).toMatchObject({ amount: "", contactId: null });
  });
});

describe("TransferForm — coming back to a page Next kept in <Activity>", () => {
  it("forgets the errors of the last attempt", async () => {
    const user = userEvent.setup();
    const form = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <TransferDraftProvider ownerId="usr_demo">
          <TransferForm senderId={"usr_demo" as UserId} balance={BALANCE} contacts={CONTACTS} />
        </TransferDraftProvider>
      </Activity>
    );
    const { rerender } = render(form("visible"));
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    const amount = screen.getByRole("textbox", { name: "¿Cuánto quieres enviar?" });
    expect(amount).toHaveAttribute("aria-invalid", "true");

    rerender(form("hidden"));
    rerender(form("visible"));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "¿Cuánto quieres enviar?" })).not.toHaveAttribute(
        "aria-invalid",
        "true",
      ),
    );
    expect(screen.queryByText("Elige a quién le vas a enviar dinero.")).not.toBeInTheDocument();
  });
});
