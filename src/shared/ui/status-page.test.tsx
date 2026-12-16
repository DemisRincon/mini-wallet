import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PageError } from "./page-error";
import { StatusPage } from "./status-page";

describe("StatusPage", () => {
  it("is titled by the page's h1 and offers a way out", () => {
    render(
      <StatusPage
        title="No encontramos esta página"
        description="Revisa la dirección."
        actions={<a href="/home">Ir al inicio</a>}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "No encontramos esta página" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute("href", "/home");
  });
});

describe("PageError", () => {
  it("never shows the error's message, and retries on request", async () => {
    const retry = jest.fn();
    render(<PageError error={new Error("db password is hunter2")} retry={retry} />);
    expect(screen.queryByText(/hunter2/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(retry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute("href", "/home");
  });

  it("turns the server digest into a support code", () => {
    const error = Object.assign(new Error("hidden"), { digest: "3141592653" });
    render(<PageError error={error} retry={() => {}} />);
    expect(screen.getByText("31415926")).toBeVisible();
  });

  it("has no support code when the error has no digest (or is not an Error)", () => {
    render(<PageError error="boom" retry={() => {}} />);
    expect(screen.queryByText(/comparte este código/)).toBeNull();
  });
});
