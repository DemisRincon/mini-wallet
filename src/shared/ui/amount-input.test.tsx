import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { expectNoAxeViolations } from "@/test/axe";
import { AmountInput } from "./amount-input";

function Harness({ initial = "", onValue }: { initial?: string; onValue?: (v: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <AmountInput
      label="Monto"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValue?.(next);
      }}
    />
  );
}

describe("AmountInput", () => {
  it("opens the decimal keyboard on mobile and shows the peso sign", () => {
    render(<Harness />);
    const input = screen.getByRole("textbox", { name: "Monto" });

    expect(input).toHaveAttribute("inputmode", "decimal");
    expect(input).toHaveAttribute("autocomplete", "off");
    expect(screen.getByText("$")).toHaveAttribute("aria-hidden", "true");
  });

  it("groups thousands while typing and reports the raw value", async () => {
    const onValue = jest.fn();
    render(<Harness onValue={onValue} />);

    await userEvent.type(screen.getByRole("textbox"), "1234.567");

    expect(screen.getByRole("textbox")).toHaveValue("1,234.56");
    expect(onValue).toHaveBeenLastCalledWith("1234.56");
  });

  it("accepts a pasted amount with symbol and commas", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.paste("$1,500.75");
    expect(screen.getByRole("textbox")).toHaveValue("1,500.75");
  });

  it("ignores pasted text that is not an amount", async () => {
    render(<Harness initial="50" />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.paste("hola");
    expect(screen.getByRole("textbox")).toHaveValue("50");
  });

  it("keeps the caret in place when a grouping comma appears before it", async () => {
    render(<Harness initial="123" />);
    const input = screen.getByRole<HTMLInputElement>("textbox");

    await userEvent.type(input, "4", { initialSelectionStart: 3, initialSelectionEnd: 3 });

    expect(input).toHaveValue("1,234");
    expect(input.selectionStart).toBe(5);
  });

  it("shows an error accessibly", () => {
    render(
      <AmountInput label="Monto" value="" onValueChange={() => {}} error="Ingresa el monto." />,
    );
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Ingresa el monto.");
  });

  it("forwards the ref, as an object or a callback", () => {
    const objectRef = createRef<HTMLInputElement>();
    const callbackRef = jest.fn<(node: HTMLInputElement | null) => void>();
    render(
      <>
        <AmountInput label="A" value="" onValueChange={() => {}} ref={objectRef} />
        <AmountInput label="B" value="" onValueChange={() => {}} ref={callbackRef} />
      </>,
    );
    expect(objectRef.current).toBeInstanceOf(HTMLInputElement);
    expect(callbackRef).toHaveBeenCalledWith(expect.any(HTMLInputElement));
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Harness initial="1250.5" />);
    await expectNoAxeViolations(container);
  });
});

describe("AmountInput — autofill (ADR-022, G10)", () => {
  it("never suggests amounts typed before", () => {
    render(<Harness />);
    expect(screen.getByRole("textbox")).toHaveAttribute("autocomplete", "off");
  });
});
