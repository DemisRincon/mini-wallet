import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Cents } from "@/domain/money/money.types";
import { expectNoAxeViolations } from "@/test/axe";
import type { SubmissionFailure } from "../submission.types";
import { TransferResult } from "./transfer-result";

function setup(failure: SubmissionFailure) {
  const onRetry = jest.fn();
  const onVerify = jest.fn();
  const view = render(
    <TransferResult
      failure={failure}
      balance={2_550 as Cents}
      onRetry={onRetry}
      onVerify={onVerify}
    />,
  );
  return { onRetry, onVerify, user: userEvent.setup(), ...view };
}

describe("TransferResult", () => {
  it.each<[SubmissionFailure, string, string]>([
    [{ kind: "network" }, "Se perdió la conexión", "Reintentar"],
    [{ kind: "not_completed" }, "El envío no se realizó", "Reintentar"],
    [{ kind: "timeout" }, "La operación tardó demasiado", "Verificar estado"],
    [{ kind: "insufficient_funds" }, "No tienes saldo suficiente", "Editar monto"],
    [
      { kind: "rejected", messages: ["Supera el límite."] },
      "No pudimos hacer el envío",
      "Editar datos",
    ],
    [{ kind: "session_expired" }, "Tu sesión terminó", "Entrar de nuevo"],
    [
      { kind: "unknown", supportCode: "A1B2C3D4" },
      "No pudimos completar la transferencia",
      "Volver al inicio",
    ],
  ])("%o: says %s and offers %s", async (failure, title, action) => {
    const { container } = setup(failure);
    expect(screen.getByRole("alert")).toHaveTextContent(title);
    expect(screen.getByText(action)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("retries a network error", async () => {
    const { user, onRetry } = setup({ kind: "network" });
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("asks to verify a timeout instead of sending again", async () => {
    const { user, onVerify, onRetry } = setup({ kind: "timeout" });
    expect(screen.getByRole("alert")).toHaveTextContent("Es posible que el envío sí se haya hecho");
    await user.click(screen.getByRole("button", { name: "Verificar estado" }));
    expect(onVerify).toHaveBeenCalledTimes(1);
    expect(onRetry).not.toHaveBeenCalled();
  });

  it("shows the current balance and links to edit the amount", () => {
    setup({ kind: "insufficient_funds" });
    expect(screen.getByRole("alert")).toHaveTextContent("Tu saldo actual es $25.50");
    expect(screen.getByRole("link", { name: "Editar monto" })).toHaveAttribute("href", "/transfer");
  });

  it("lists the server's reasons when it rejects the transfer", () => {
    setup({ kind: "rejected", messages: ["Supera el límite.", "Otra regla."] });
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Supera el límite.",
      "Otra regla.",
    ]);
  });

  it("gives a support code for an unknown error", () => {
    setup({ kind: "unknown", supportCode: "A1B2C3D4" });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "comparte este código con soporte: A1B2C3D4",
    );
    expect(screen.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/home");
  });

  it("sends an expired session to sign in again", () => {
    setup({ kind: "session_expired" });
    expect(screen.getByRole("link", { name: "Entrar de nuevo" })).toHaveAttribute(
      "href",
      "/login?reason=expired",
    );
  });
});
