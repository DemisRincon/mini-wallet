import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { err, ok } from "@/domain/shared/result";
import type { ApiFailure } from "@/shared/api/client.types";
import { expectNoAxeViolations } from "@/test/axe";
import type * as Form from "./new-contact-form";

const replace = jest.fn();
const saveContact = jest.fn<(input: { identifier: string; name?: string }) => Promise<unknown>>();
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
jest.mock("../api", () => ({ saveContact: (input: never) => saveContact(input) }));

// Loaded after the mocks: jest.mock is not hoisted above static imports here.
let NewContactForm: typeof Form.NewContactForm;
beforeAll(async () => {
  ({ NewContactForm } = await import("./new-contact-form"));
});
beforeEach(() => {
  replace.mockReset();
  saveContact.mockReset();
});

const SAVED = {
  id: "ct_new",
  name: "Carlos Méndez",
  identifier: { kind: "phone", value: "5578901234" },
};
const failure = (code: ApiFailure["code"], title = "x"): ApiFailure => ({
  code,
  title,
  status: 422,
  retryable: false,
});

function setup() {
  const onSaved = jest.fn();
  const user = userEvent.setup();
  const view = render(<NewContactForm onSaved={onSaved} />);
  const toggle = screen.getByRole("button", { name: "Agregar a alguien nuevo" });
  return { user, onSaved, toggle, ...view };
}

describe("NewContactForm", () => {
  it("opens as a disclosure and focuses the first field", async () => {
    const { user, toggle, container } = setup();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("textbox", { name: "Correo o celular" })).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it("validates the identifier before calling the server", async () => {
    const { user, toggle } = setup();
    await user.click(toggle);
    await user.click(screen.getByRole("button", { name: "Guardar y elegir" }));
    const field = screen.getByRole("textbox", { name: "Correo o celular" });
    expect(field).toHaveAccessibleDescription(
      expect.stringContaining("Ingresa el correo o el celular de la persona."),
    );
    expect(field).toHaveFocus();
    expect(saveContact).not.toHaveBeenCalled();
  });

  it("saves, hands the contact over, closes and returns focus", async () => {
    saveContact.mockResolvedValue(ok(SAVED));
    const { user, toggle, onSaved } = setup();
    await user.click(toggle);
    await user.type(screen.getByRole("textbox", { name: "Correo o celular" }), "55 7890 1234");
    await user.type(screen.getByRole("textbox", { name: "Nombre (opcional)" }), "  Carlos  ");
    await user.keyboard("{Enter}");

    expect(saveContact).toHaveBeenCalledWith({ identifier: "55 7890 1234", name: "Carlos" });
    expect(onSaved).toHaveBeenCalledWith(SAVED);
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });

  it("omits an empty name, so the account's name is used", async () => {
    saveContact.mockResolvedValue(ok(SAVED));
    const { user, toggle } = setup();
    await user.click(toggle);
    await user.type(
      screen.getByRole("textbox", { name: "Correo o celular" }),
      "carlos.mendez@wallet.test{Enter}",
    );
    expect(saveContact).toHaveBeenCalledWith({ identifier: "carlos.mendez@wallet.test" });
  });

  it("shows a duplicate or unknown account on the field", async () => {
    saveContact.mockResolvedValue(
      err(failure("CONTACT_EXISTS", "Ese contacto ya está en tu lista")),
    );
    const { user, toggle, onSaved } = setup();
    await user.click(toggle);
    await user.type(screen.getByRole("textbox", { name: "Correo o celular" }), "5534567890{Enter}");
    expect(screen.getByRole("textbox", { name: "Correo o celular" })).toHaveAccessibleDescription(
      expect.stringContaining("Ese contacto ya está en tu lista."),
    );
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("shows a connection problem as an alert and keeps what was typed", async () => {
    saveContact.mockResolvedValue(err(failure("NETWORK_ERROR")));
    const { user, toggle } = setup();
    await user.click(toggle);
    await user.type(screen.getByRole("textbox", { name: "Correo o celular" }), "5578901234{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos guardar el contacto");
    expect(screen.getByRole("textbox", { name: "Correo o celular" })).toHaveValue("5578901234");
  });

  it("sends an expired session back to login", async () => {
    saveContact.mockResolvedValue(err(failure("UNAUTHORIZED")));
    const { user, toggle } = setup();
    await user.click(toggle);
    await user.type(screen.getByRole("textbox", { name: "Correo o celular" }), "5578901234{Enter}");
    expect(replace).toHaveBeenCalledWith("/login?reason=expired");
  });

  it("cancels back to the toggle", async () => {
    const { user, toggle } = setup();
    await user.click(toggle);
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });
});

describe("NewContactForm — autofill (ADR-022, G10)", () => {
  it("never fills someone else's data with the person's own, nor spellchecks it", async () => {
    const { user, toggle } = setup();
    await user.click(toggle);
    for (const name of ["Correo o celular", "Nombre (opcional)"]) {
      const field = screen.getByRole("textbox", { name });
      expect(field).toHaveAttribute("autocomplete", "off");
      expect(field).toHaveAttribute("spellcheck", "false");
    }
  });
});
