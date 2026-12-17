import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { ReceiptNotFound } from "./receipt-not-found";

describe("ReceiptNotFound", () => {
  it("sends the person to their movements", () => {
    render(<ReceiptNotFound />);
    expect(screen.getByText("No encontramos este comprobante")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver mis movimientos" })).toHaveAttribute(
      "href",
      "/home",
    );
  });
});
