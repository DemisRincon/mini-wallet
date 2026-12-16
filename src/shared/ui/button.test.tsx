import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { expectNoAxeViolations } from "@/test/axe";
import { Button } from "./button";

describe("Button", () => {
  it("is a non-submitting button by default", () => {
    render(<Button>Continuar</Button>);
    expect(screen.getByRole("button", { name: "Continuar" })).toHaveAttribute("type", "button");
  });

  it("can submit a form when asked", () => {
    render(<Button type="submit">Enviar</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("calls onClick", async () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Continuar</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("while loading: is busy, disabled and ignores clicks (no double submit)", async () => {
    const onClick = jest.fn();
    render(
      <Button loading onClick={onClick}>
        Enviar dinero
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Enviar dinero" });

    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("applies variant and size classes, and lets className extend them", () => {
    render(
      <Button variant="danger" size="lg" fullWidth className="mt-4">
        Cancelar
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveClass("bg-danger-solid", "h-12", "w-full", "mt-4");
  });

  it("forwards the ref to the button element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ok</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("has no accessibility violations in any variant", async () => {
    const { container } = render(
      <>
        <Button>Primario</Button>
        <Button variant="secondary">Secundario</Button>
        <Button variant="ghost">Fantasma</Button>
        <Button variant="danger">Peligro</Button>
        <Button loading>Cargando</Button>
      </>,
    );
    await expectNoAxeViolations(container);
  });

  it("rejects unknown variants at compile time", () => {
    // @ts-expect-error: "danjer" is not a variant.
    render(<Button variant="danjer">X</Button>);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });
});
