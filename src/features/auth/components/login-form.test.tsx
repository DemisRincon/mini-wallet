import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "@/test/axe";
import type { LoginState } from "../auth.types";
import type * as LoginFormModule from "./login-form";

type LoginAction = (previous: LoginState, formData: FormData) => Promise<LoginState>;
const login = jest.fn<LoginAction>();
jest.mock("../actions", () => ({ login: (...args: Parameters<LoginAction>) => login(...args) }));

// Loaded after the mock: jest.mock is not hoisted above static imports here.
let LoginForm: typeof LoginFormModule.LoginForm;
beforeAll(async () => {
  ({ LoginForm } = await import("./login-form"));
});
beforeEach(() => {
  login.mockReset();
});

const field = () => screen.getByRole("textbox", { name: "Correo o celular" });
const password = () => screen.getByLabelText("Contraseña");
const submit = () => screen.getByRole("button", { name: /Entrar|Entrando/ });

describe("LoginForm", () => {
  it("requires the identifier on submit, without calling the server", async () => {
    const user = userEvent.setup();
    render(<LoginForm returnTo={null} />);

    await user.click(submit());

    expect(field()).toHaveAccessibleDescription(expect.stringContaining("Ingresa tu correo"));
    expect(field()).toHaveAttribute("aria-invalid", "true");
    expect(field()).toHaveFocus();
    expect(login).not.toHaveBeenCalled();
  });

  it("requires the password on submit, without calling the server", async () => {
    const user = userEvent.setup();
    render(<LoginForm returnTo={null} />);

    await user.type(field(), "ana.lopez@wallet.test");
    await user.click(submit());

    expect(password()).toHaveAccessibleDescription(
      expect.stringContaining("Escribe tu contraseña"),
    );
    expect(password()).toHaveFocus();
    expect(login).not.toHaveBeenCalled();
  });

  it("validates the format on blur and clears the error while typing", async () => {
    const user = userEvent.setup();
    render(<LoginForm returnTo={null} />);

    await user.type(field(), "ana@");
    await user.tab();
    expect(field()).toHaveAccessibleDescription(expect.stringContaining("correo válido"));

    await user.type(field(), "correo.com");
    expect(field()).not.toHaveAttribute("aria-invalid");
  });

  it("does not complain on blur when nothing was typed", async () => {
    const user = userEvent.setup();
    render(<LoginForm returnTo={null} />);

    await user.click(field());
    await user.tab();
    expect(field()).not.toHaveAttribute("aria-invalid");
  });

  it("shows the loading state while the server answers, then its error", async () => {
    let answer: (state: LoginState) => void = () => {};
    login.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(<LoginForm returnTo={null} />);

    await user.type(field(), "nadie@wallet.test");
    await user.type(password(), "Demo1234!");
    await user.click(submit());

    expect(submit()).toHaveTextContent("Entrando…");
    expect(submit()).toBeDisabled();
    expect(submit()).toHaveAttribute("aria-busy", "true");

    await act(async () => {
      answer({
        status: "error",
        attempt: 1,
        values: { identifier: "nadie@wallet.test" },
        formError: { title: "No encontramos tu cuenta", description: "Revisa tu correo." },
      });
    });

    expect(await screen.findByRole("alert")).toHaveTextContent("No encontramos tu cuenta");
    expect(field()).toHaveValue("nadie@wallet.test");
    // A wrong pair empties the password and puts the person there to try again.
    expect(password()).toHaveValue("");
    expect(password()).toHaveFocus();
    expect(submit()).toHaveTextContent("Entrar");
  });

  it("sends what was typed and the returnTo to the action", async () => {
    login.mockResolvedValue({ status: "idle", attempt: 0, values: { identifier: "" } });
    const user = userEvent.setup();
    render(<LoginForm returnTo="/transfer" />);

    await user.type(field(), "ana.lopez@wallet.test");
    await user.type(password(), "Demo1234!");
    await user.click(submit());

    const formData = login.mock.calls[0]?.[1];
    expect(formData?.get("identifier")).toBe("ana.lopez@wallet.test");
    expect(formData?.get("password")).toBe("Demo1234!");
    expect(formData?.get("returnTo")).toBe("/transfer");
  });

  it("shows a field error that came from the server", async () => {
    login.mockResolvedValue({
      status: "error",
      attempt: 1,
      values: { identifier: "5512" },
      fieldErrors: { identifier: "Escribe un celular de 10 dígitos." },
    });
    const user = userEvent.setup();
    render(<LoginForm returnTo={null} />);

    // Bypass the client check to simulate a server-only answer.
    await user.type(field(), "5512345678");
    await user.type(password(), "Demo1234!");
    await user.click(submit());

    expect(await screen.findByText("Escribe un celular de 10 dígitos.")).toBeInTheDocument();
    expect(field()).toHaveValue("5512");
  });

  it("has no accessibility violations, with and without errors", async () => {
    const user = userEvent.setup();
    const { container } = render(<LoginForm returnTo={null} />);
    await expectNoAxeViolations(container);

    await user.click(submit());
    await expectNoAxeViolations(container);
  });
});

describe("LoginForm — autofill (ADR-022, G10)", () => {
  it("lets password managers fill the identifier, without autocorrect or spellcheck", () => {
    render(<LoginForm returnTo={null} />);
    const field = screen.getByRole("textbox", { name: "Correo o celular" });
    expect(field).toHaveAttribute("autocomplete", "username");
    expect(field).toHaveAttribute("autocapitalize", "none");
    expect(field).toHaveAttribute("autocorrect", "off");
    expect(field).toHaveAttribute("spellcheck", "false");
  });

  it("hides the password and lets password managers fill it", () => {
    render(<LoginForm returnTo={null} />);
    expect(password()).toHaveAttribute("type", "password");
    expect(password()).toHaveAttribute("autocomplete", "current-password");
  });
});
