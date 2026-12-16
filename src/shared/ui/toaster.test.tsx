import { afterEach, describe, expect, it } from "@jest/globals";
import { act, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { Toaster } from "./toaster";

// Sonner keeps toasts in a module-level store; clear it so tests stay independent.
afterEach(() => {
  act(() => {
    toast.dismiss();
  });
});

describe("Toaster", () => {
  it("labels the notification region in Spanish", () => {
    render(<Toaster />);
    expect(screen.getByRole("region", { name: /Notificaciones/ })).toBeInTheDocument();
  });

  it("maps sonner's colours to the design tokens (dark mode comes with them)", async () => {
    render(<Toaster />);
    act(() => {
      toast("Hola");
    });
    await screen.findByText("Hola");
    const toaster = document.querySelector<HTMLElement>("[data-sonner-toaster]");
    expect(toaster?.style.getPropertyValue("--normal-bg")).toBe("var(--surface)");
    expect(toaster?.style.getPropertyValue("--success-text")).toBe("var(--success)");
    expect(toaster?.style.getPropertyValue("--error-text")).toBe("var(--danger)");
  });

  it("shows a success toast with a Spanish close button", async () => {
    render(<Toaster />);
    act(() => {
      toast.success("Enviaste $250.00 a Luis Pérez");
    });
    expect(await screen.findByText("Enviaste $250.00 a Luis Pérez")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar notificación" })).toBeInTheDocument();
  });
});
