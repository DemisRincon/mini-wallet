import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { expectNoAxeViolations } from "@/test/axe";
import { AppHeader } from "./app-header";
import { HeaderUser } from "./header-user";

describe("AppHeader", () => {
  it("links the brand to home and renders the user and action slots", async () => {
    const { container } = render(
      <AppHeader user={<HeaderUser name="Ana López" />} actions={<LogoutButton />} />,
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mini Wallet" })).toHaveAttribute("href", "/home");
    await expectNoAxeViolations(container);
  });
});

describe("HeaderUser", () => {
  it("shows the avatar with the full name and the first name", () => {
    render(<HeaderUser name="Ana López" />);
    expect(screen.getByRole("img", { name: "Ana López" })).toHaveTextContent("AL");
    expect(screen.getByText("Ana")).toBeInTheDocument();
  });
});

describe("LogoutButton", () => {
  it("is a submit button inside a form, named for screen readers", () => {
    render(<LogoutButton />);
    const button = screen.getByRole("button", { name: "Cerrar sesión" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button.closest("form")).not.toBeNull();
  });

  it("takes its name from its own text, so the visible words match it (WCAG 2.5.3)", () => {
    render(<LogoutButton />);
    const button = screen.getByRole("button", { name: "Cerrar sesión" });
    expect(button).not.toHaveAttribute("aria-label");
    expect(button).toHaveTextContent("Cerrar sesión");
  });
});
