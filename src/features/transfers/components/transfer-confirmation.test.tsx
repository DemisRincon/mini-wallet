import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Cents } from "@/domain/money/money.types";
import { err, ok } from "@/domain/shared/result";
import type { Result } from "@/domain/shared/result.types";
import type { ApiFailure } from "@/shared/api/client.types";
import type { Scenario, TransferDto } from "../contracts";
import type { TransferRequest } from "../submission.types";
import type * as Confirmation from "./transfer-confirmation";

type Outcome = Result<TransferDto, ApiFailure>;
const sendTransfer = jest.fn<(request: TransferRequest, scenario?: Scenario) => Promise<Outcome>>();
const getTransferStatus = jest.fn<(key: string) => Promise<Outcome>>();
jest.mock("../api", () => ({
  sendTransfer: (...args: [TransferRequest, Scenario?]) => sendTransfer(...args),
  getTransferStatus: (key: never) => getTransferStatus(key),
}));

let TransferConfirmation: typeof Confirmation.TransferConfirmation;
beforeAll(async () => {
  ({ TransferConfirmation } = await import("./transfer-confirmation"));
});
beforeEach(() => {
  sendTransfer.mockReset();
  getTransferStatus.mockReset();
});

const REQUEST: TransferRequest = {
  key: "0b5c1f7e-4d2a-4c3b-9e8f-1a2b3c4d5e6f",
  contactId: "ct_luis",
  amount: 125_050 as Cents,
};
const TRANSFER = { transactionId: "tr_1" } as TransferDto;
const failure = (code: ApiFailure["code"]): Outcome =>
  err({ code, title: "x", status: 500, retryable: false });

function setup() {
  const onSucceeded = jest.fn();
  render(
    <TransferConfirmation request={REQUEST} balance={1_000 as Cents} onSucceeded={onSucceeded} />,
  );
  return { onSucceeded, user: userEvent.setup() };
}

describe("TransferConfirmation", () => {
  it("says how much will be sent and reports success", async () => {
    sendTransfer.mockResolvedValue(ok(TRANSFER));
    const { user, onSucceeded } = setup();
    await user.click(screen.getByRole("button", { name: "Enviar $1,250.50" }));
    await waitFor(() => expect(onSucceeded).toHaveBeenCalledWith(TRANSFER));
    expect(sendTransfer).toHaveBeenCalledWith(REQUEST, undefined);
  });

  it("lets the reviewer pick the outcome, then shows its screen (ADR-035)", async () => {
    sendTransfer.mockResolvedValue(failure("INSUFFICIENT_FUNDS"));
    const { user } = setup();
    const select = screen.getByRole("combobox", { name: "Resultado de la prueba" });
    expect(select).toHaveValue("random");
    await user.selectOptions(select, "Fondos insuficientes");
    await user.click(screen.getByRole("button", { name: "Enviar $1,250.50" }));
    await waitFor(() => expect(sendTransfer).toHaveBeenCalledWith(REQUEST, "insufficient_funds"));
    // The failure screen replaces the picker: the choice applied to that send.
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("shows a busy button that cannot send twice while waiting", async () => {
    sendTransfer.mockReturnValue(new Promise(() => {}));
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Enviar $1,250.50" }));
    const busy = screen.getByRole("button", { name: "Enviando…" });
    expect(busy).toHaveAttribute("aria-busy", "true");
    await user.click(busy);
    expect(sendTransfer).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("link", { name: "Editar datos" })).not.toBeInTheDocument();
  });

  it("moves focus to the failure and retries with the same request", async () => {
    sendTransfer
      .mockResolvedValueOnce(failure("NETWORK_ERROR"))
      .mockResolvedValueOnce(ok(TRANSFER));
    const { user, onSucceeded } = setup();
    await user.click(screen.getByRole("button", { name: "Enviar $1,250.50" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Se perdió la conexión");
    expect(alert.parentElement?.parentElement).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    await waitFor(() => expect(onSucceeded).toHaveBeenCalledWith(TRANSFER));
    expect(sendTransfer.mock.calls).toEqual([[REQUEST], [REQUEST]]);
  });

  it("after a timeout, verifies and finds the transfer", async () => {
    sendTransfer.mockResolvedValue(failure("TIMEOUT"));
    getTransferStatus.mockResolvedValue(ok(TRANSFER));
    const { user, onSucceeded } = setup();
    await user.click(screen.getByRole("button", { name: "Enviar $1,250.50" }));
    await user.click(await screen.findByRole("button", { name: "Verificar estado" }));
    await waitFor(() => expect(onSucceeded).toHaveBeenCalledWith(TRANSFER));
    expect(sendTransfer).toHaveBeenCalledTimes(1);
  });

  it("shows the current balance when the bank says there is not enough", async () => {
    sendTransfer.mockResolvedValue(failure("INSUFFICIENT_FUNDS"));
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Enviar $1,250.50" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Tu saldo actual es $10.00");
  });
});
