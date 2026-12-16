import { beforeEach, describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { PageHeading, resetPageHeadingForTests } from "./page-heading";

beforeEach(() => {
  resetPageHeadingForTests();
  (document.activeElement as HTMLElement | null)?.blur();
});

describe("PageHeading", () => {
  it("is the page's h1, focusable only by script", () => {
    render(<PageHeading>Revisa tu envío</PageHeading>);
    const heading = screen.getByRole("heading", { level: 1, name: "Revisa tu envío" });
    expect(heading).toHaveAttribute("tabindex", "-1");
  });

  it("leaves focus alone on the document's first page", () => {
    render(<PageHeading>Inicio</PageHeading>);
    expect(document.body).toHaveFocus();
  });

  it("takes the focus when a later page is shown and focus was lost", () => {
    render(<PageHeading>Inicio</PageHeading>).unmount();
    render(<PageHeading>Enviar dinero</PageHeading>);
    expect(screen.getByRole("heading", { name: "Enviar dinero" })).toHaveFocus();
  });

  it("takes the focus from an element that is no longer visible (the page left behind)", () => {
    render(<PageHeading>Inicio</PageHeading>).unmount();
    const left = render(<button type="button">Continuar</button>);
    const button = screen.getByRole("button", { name: "Continuar" });
    button.focus();
    // jsdom has no layout: stand in for the hidden <Activity> of the page left behind.
    Object.assign(button, { checkVisibility: () => false });
    render(<PageHeading>Revisa tu envío</PageHeading>);
    expect(screen.getByRole("heading", { name: "Revisa tu envío" })).toHaveFocus();
    left.unmount();
  });

  it("does not steal focus the person already moved somewhere else", () => {
    render(<PageHeading>Inicio</PageHeading>).unmount();
    render(
      <>
        <input aria-label="Monto" autoFocus />
        <PageHeading>Enviar dinero</PageHeading>
      </>,
    );
    expect(screen.getByLabelText("Monto")).toHaveFocus();
  });
});
