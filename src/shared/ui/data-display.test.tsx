import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { toCents } from "@/domain/money/money";
import type { Cents } from "@/domain/money/money.types";
import { expectNoAxeViolations } from "@/test/axe";
import { Avatar } from "./avatar";
import { avatarTone, initialsOf } from "./avatar.utils";
import { Badge } from "./badge";
import { StatusPill } from "./status-pill";
import { Card } from "./card";
import { ListItem } from "./list-item";
import { Money } from "./money";
import { Stepper } from "./stepper";

function cents(n: number): Cents {
  const result = toCents(n);
  if (!result.ok) throw new Error("invalid fixture");
  return result.value;
}

describe("Avatar", () => {
  it.each([
    ["Ana López", "AL"],
    ["ana maría lópez", "AM"],
    ["Ángel", "Á"],
    ["  Luis   Pérez  ", "LP"],
    ["", "?"],
  ])("shows the initials of %j as %j", (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });

  it("gives the same person the same colour every time", () => {
    expect(avatarTone("Ana López")).toBe(avatarTone("Ana López"));
    const tones = new Set(
      ["Ana López", "Luis Pérez", "Sofía Ramírez", "Diego Cruz", "Valeria"].map(avatarTone),
    );
    expect(tones.size).toBeGreaterThan(1);
  });

  it("is labelled with the full name for screen readers", () => {
    render(<Avatar name="Ana López" />);
    expect(screen.getByRole("img", { name: "Ana López" })).toHaveTextContent("AL");
  });
});

describe("Money", () => {
  it("formats an amount without sign by default", () => {
    render(<Money amount={cents(125_050)} />);
    expect(screen.getByText("$1,250.50")).toHaveClass("tabular-nums");
  });

  it("marks incoming money with + and the success colour", () => {
    render(<Money amount={cents(25_000)} direction="incoming" />);
    expect(screen.getByText("+$250.00")).toHaveClass("text-success");
  });

  it("marks outgoing money with a typographic minus, not as an error", () => {
    render(<Money amount={cents(25_000)} direction="outgoing" />);
    const money = screen.getByText("\u2212$250.00");
    expect(money).toHaveClass("text-text");
    expect(money).not.toHaveClass("text-danger");
  });
});

describe("Badge and StatusPill", () => {
  it("renders a badge with its tone", () => {
    render(<Badge tone="info">Nuevo</Badge>);
    expect(screen.getByText("Nuevo")).toHaveClass("bg-info-subtle", "text-info");
  });

  it.each([
    ["completed", "Completada", "text-success"],
    ["pending", "Pendiente", "text-warning"],
    ["failed", "Fallida", "text-danger"],
  ] as const)("shows a %s transaction in Spanish", (status, label, colour) => {
    render(<StatusPill status={status} />);
    expect(screen.getByText(label)).toHaveClass(colour);
  });
});

describe("Stepper", () => {
  it("marks the current step and announces completed ones", () => {
    render(
      <Stepper
        label="Pasos del envío"
        steps={["Destinatario", "Monto", "Confirmar"]}
        current={1}
      />,
    );

    const list = screen.getByRole("list", { name: "Pasos del envío" });
    const items = screen.getAllByRole("listitem");
    expect(list).toBeInTheDocument();
    expect(items[0]).toHaveTextContent("Destinatario (completado)");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[2]).not.toHaveAttribute("aria-current");
  });
});

describe("Card and ListItem", () => {
  it("compose a contact row", () => {
    render(
      <Card>
        <ListItem
          leading={<Avatar name="Luis Pérez" />}
          title="Luis Pérez"
          description="55 1234 5678"
          trailing={<Money amount={cents(5_000)} direction="incoming" />}
        />
      </Card>,
    );
    expect(screen.getByText("Luis Pérez")).toBeInTheDocument();
    expect(screen.getByText("55 1234 5678")).toHaveClass("text-text-muted");
  });
});

describe("ListItem", () => {
  it("can be just a title", () => {
    const { container } = render(<ListItem title="Solo título" />);
    expect(screen.getByText("Solo título")).toBeInTheDocument();
    expect(container.firstElementChild?.children).toHaveLength(1);
  });
});

describe("data display components", () => {
  it("have no accessibility violations", async () => {
    const { container } = render(
      <main>
        <Card>
          <ListItem
            leading={<Avatar name="Ana López" />}
            title="Ana López"
            description="Hoy, 10:30"
            trailing={<Money amount={cents(1_000)} direction="outgoing" />}
          />
        </Card>
        <StatusPill status="pending" />
        <Stepper label="Pasos" steps={["Uno", "Dos"]} current={0} />
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
