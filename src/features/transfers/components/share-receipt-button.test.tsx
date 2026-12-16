import { afterEach, beforeAll, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type * as Button from "./share-receipt-button";

const success = jest.fn();
const error = jest.fn();
jest.mock("sonner", () => ({
  toast: { success: (m: never) => success(m), error: (m: never) => error(m) },
}));

let ShareReceiptButton: typeof Button.ShareReceiptButton;
beforeAll(async () => {
  ({ ShareReceiptButton } = await import("./share-receipt-button"));
});

const original = { share: navigator.share };
afterEach(() => {
  Object.defineProperty(navigator, "share", { value: original.share, configurable: true });
  success.mockReset();
  error.mockReset();
});

function setup(share?: (data: ShareData) => Promise<void>) {
  Object.defineProperty(navigator, "share", { value: share, configurable: true });
  // user-event installs its own clipboard; spy on it after setup.
  const user = userEvent.setup();
  render(<ShareReceiptButton text="Comprobante" />);
  return { user, button: screen.getByRole("button", { name: "Compartir comprobante" }) };
}

describe("ShareReceiptButton", () => {
  it("uses the system share sheet when there is one", async () => {
    const share = jest.fn((_data: ShareData) => Promise.resolve());
    const { user, button } = setup(share);
    await user.click(button);
    expect(share).toHaveBeenCalledWith({ title: "Comprobante de envío", text: "Comprobante" });
    expect(success).not.toHaveBeenCalled();
  });

  it("does nothing more when the person closes the sheet", async () => {
    const share = jest.fn(() => Promise.reject(new DOMException("closed", "AbortError")));
    const { user, button } = setup(share);
    await user.click(button);
    expect(success).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("copies the text where sharing is not available", async () => {
    const { user, button } = setup(undefined);
    await user.click(button);
    expect(await navigator.clipboard.readText()).toBe("Comprobante");
    expect(success).toHaveBeenCalledWith("Copiamos el comprobante");
  });

  it("copies when sharing is refused for another reason", async () => {
    const share = jest.fn(() => Promise.reject(new DOMException("no", "NotAllowedError")));
    const { user, button } = setup(share);
    await user.click(button);
    expect(await navigator.clipboard.readText()).toBe("Comprobante");
  });

  it("says so when copying fails", async () => {
    const { user, button } = setup(undefined);
    jest.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new Error("denied"));
    await user.click(button);
    expect(error).toHaveBeenCalledWith("No pudimos copiar el comprobante");
  });
});
