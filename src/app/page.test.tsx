import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import Page from "./page";

describe("temporary landing page", () => {
  it("shows the product name and its description in Spanish (ADR-001)", () => {
    render(<Page />);

    expect(screen.getByRole("heading", { level: 1, name: "Mini Wallet" })).toBeInTheDocument();
    expect(screen.getByText(/estamos construyendo tu wallet/i)).toBeInTheDocument();
  });
});
