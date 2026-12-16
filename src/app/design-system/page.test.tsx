import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { env } from "@/server/env";
import { expectNoAxeViolations } from "@/test/axe";
import Page, { generateMetadata } from "./page";

let restore = () => {};
afterEach(() => restore());

function withNodeEnv(nodeEnv: typeof env.NODE_ENV) {
  const original = env.NODE_ENV;
  env.NODE_ENV = nodeEnv;
  return () => {
    env.NODE_ENV = original;
  };
}

describe("/design-system", () => {
  it("does not exist in production (renders Next's 404)", () => {
    restore = withNodeEnv("production");
    jest.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Page />)).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });

  it("is never indexed; in production it is titled as the 404 it shows", () => {
    restore = withNodeEnv("production");
    expect(generateMetadata()).toEqual({
      title: "Página no encontrada",
      robots: { index: false, follow: false },
    });
    env.NODE_ENV = "development";
    expect(generateMetadata()).toMatchObject({ title: "Design system" });
  });

  it("shows every group of components in development", async () => {
    restore = withNodeEnv("development");
    render(<Page />);

    for (const section of [
      "Color",
      "Tipografía",
      "Botones",
      "Campos",
      "Feedback",
      "Datos",
      "Notificaciones",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name: section })).toBeInTheDocument();
    }
  });

  it("validates the amount demo with the domain rules", async () => {
    restore = withNodeEnv("development");
    render(<Page />);
    const amount = screen.getByRole("textbox", { name: "Monto (interactivo)" });

    await userEvent.type(amount, "60000");
    expect(amount).toHaveAccessibleDescription("El monto máximo por envío es de $50,000.00.");

    await userEvent.clear(amount);
    await userEvent.type(amount, "250");
    expect(amount).toHaveAccessibleDescription("Son $250.00.");
  });

  it("has no accessibility violations as a whole", async () => {
    restore = withNodeEnv("development");
    const { container } = render(<Page />);
    await expectNoAxeViolations(container);
  });
});
