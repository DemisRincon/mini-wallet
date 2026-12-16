import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "@/test/axe";
import { TextField } from "./text-field";

describe("TextField", () => {
  it("is labelled by its label", () => {
    render(<TextField label="Correo o celular" />);
    expect(screen.getByRole("textbox", { name: "Correo o celular" })).toBeInTheDocument();
  });

  it("describes the field with its hint", () => {
    render(<TextField label="Correo" hint="Usa el correo de tu cuenta." />);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Usa el correo de tu cuenta.");
  });

  it("announces an error: invalid state plus the message as description", () => {
    render(
      <TextField
        label="Correo"
        hint="Usa el correo de tu cuenta."
        error="Escribe un correo válido."
      />,
    );
    const input = screen.getByRole("textbox");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Escribe un correo válido. Usa el correo de tu cuenta.",
    );
    expect(screen.getByText("Escribe un correo válido.")).toBeVisible();
  });

  it("is valid when there is no error", () => {
    render(<TextField label="Correo" />);
    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
  });

  it("keeps an id given by the caller", () => {
    render(<TextField label="Correo" id="login-email" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("id", "login-email");
  });

  it("renders a decorative start adornment outside the accessible name", () => {
    render(<TextField label="Monto" startAdornment="$" />);
    expect(screen.getByRole("textbox", { name: "Monto" })).toBeInTheDocument();
  });

  it("can be disabled", () => {
    render(<TextField label="Correo" disabled />);
    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("accepts typing", async () => {
    render(<TextField label="Nombre" />);
    await userEvent.type(screen.getByRole("textbox"), "Ana");
    expect(screen.getByRole("textbox")).toHaveValue("Ana");
  });

  it("has no accessibility violations, with and without error", async () => {
    const { container } = render(
      <>
        <TextField label="Correo" hint="Pista" />
        <TextField label="Celular" error="Escribe un celular de 10 dígitos." />
      </>,
    );
    await expectNoAxeViolations(container);
  });
});
