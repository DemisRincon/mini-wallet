import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expectNoAxeViolations } from "@/test/axe";
import type { ContactDto } from "../contracts";
import { RecipientPicker } from "./recipient-picker";

const CONTACTS: ContactDto[] = [
  { id: "c1", name: "Luis Pérez", identifier: { kind: "phone", value: "5534567890" } },
  { id: "c2", name: "Sofía Ramírez", identifier: { kind: "phone", value: "5545678901" } },
  { id: "c3", name: "Diego Cruz", identifier: { kind: "phone", value: "5556789012" } },
  {
    id: "c4",
    name: "Valeria Torres",
    identifier: { kind: "email", value: "valeria.torres@wallet.test" },
  },
];

function Controlled({ contacts = CONTACTS, error }: { contacts?: ContactDto[]; error?: string }) {
  const [value, setValue] = useState<string | null>(null);
  return <RecipientPicker contacts={contacts} value={value} onChange={setValue} error={error} />;
}

describe("RecipientPicker", () => {
  it("is a labelled radio group with masked identifiers", async () => {
    const { container } = render(<Controlled />);
    const group = screen.getByRole("group", { name: "¿A quién se lo envías?" });
    expect(group).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(4);
    expect(screen.getByRole("radio", { name: "Luis Pérez 55 •••• 7890" })).toBeInTheDocument();
    expect(screen.queryByText("5534567890")).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("selects with the mouse and moves with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByText("Sofía Ramírez"));
    expect(screen.getByRole("radio", { name: /Sofía/ })).toBeChecked();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: /Diego/ })).toBeChecked();
  });

  it("reports the choice", async () => {
    const onChange = jest.fn();
    render(<RecipientPicker contacts={CONTACTS} value={null} onChange={onChange} />);
    await userEvent.setup().click(screen.getByText("Diego Cruz"));
    expect(onChange).toHaveBeenCalledWith("c3");
  });

  it("filters by name and says when nobody matches", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.type(screen.getByRole("searchbox", { name: "Buscar en tus contactos" }), "sofia");
    expect(screen.getAllByRole("radio")).toHaveLength(1);
    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "zz");
    expect(screen.getByRole("status")).toHaveTextContent("No encontramos a nadie con «zz».");
  });

  it("skips the search box for a short list", () => {
    render(<Controlled contacts={CONTACTS.slice(0, 2)} />);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("explains what to do without contacts", () => {
    render(<Controlled contacts={[]} />);
    expect(screen.getByText(/Aún no tienes contactos guardados/)).toBeInTheDocument();
  });

  it("announces its error with the group", () => {
    render(<Controlled error="Elige a quién le vas a enviar dinero." />);
    expect(screen.getByRole("group")).toHaveAccessibleDescription(
      "Elige a quién le vas a enviar dinero.",
    );
  });
});

describe("RecipientPicker — autofill (ADR-022, G10)", () => {
  it("searches names without suggestions or a cloud spellchecker", () => {
    render(<Controlled />);
    const search = screen.getByRole("searchbox", { name: "Buscar en tus contactos" });
    expect(search).toHaveAttribute("autocomplete", "off");
    expect(search).toHaveAttribute("spellcheck", "false");
  });
});
