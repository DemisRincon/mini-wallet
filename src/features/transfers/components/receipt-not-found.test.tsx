import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { ReceiptNotFound } from "./receipt-not-found";

describe("ReceiptNotFound", () => {
  it("sends the person to their movements, without a known-error note by default", () => {
    render(<ReceiptNotFound />);
    expect(screen.getByText("No encontramos este comprobante")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver mis movimientos" })).toHaveAttribute(
      "href",
      "/home",
    );
    expect(screen.queryByText("Error conocido")).not.toBeInTheDocument();
  });

  it("on Vercel, explains that the receipt may be in another instance (ADR-036)", () => {
    render(<ReceiptNotFound knownIssue />);
    expect(screen.getByRole("status")).toHaveTextContent("el envío sí se hizo");
  });
});
