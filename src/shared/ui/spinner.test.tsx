import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { Spinner } from "./spinner";

describe("Spinner", () => {
  it("is decorative by default (used inside busy buttons)", () => {
    const { container } = render(<Spinner />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("announces its label when it stands alone", () => {
    render(<Spinner label="Cargando movimientos" />);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando movimientos");
  });
});
