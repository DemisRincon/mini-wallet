import { describe, expect, it } from "@jest/globals";
import { render, screen, within } from "@testing-library/react";
import type { Cents } from "@/domain/money/money.types";
import type { Transaction } from "@/domain/transaction.types";
import { expectNoAxeViolations } from "@/test/axe";
import { groupByDay } from "../group-by-day";
import { BalanceCard } from "./balance-card";
import { BalanceCardSkeleton } from "./balance-card-skeleton";
import { TransactionList } from "./transaction-list";
import { TransactionListSkeleton } from "./transaction-list-skeleton";
import { TransactionsEmpty } from "./transactions-empty";

const NOW = new Date("2026-12-16T16:00:00.000Z");

const tx = (overrides: Partial<Transaction> & Pick<Transaction, "id">): Transaction =>
  ({
    direction: "outgoing",
    amount: 25_000,
    status: "completed",
    createdAt: "2026-12-16T15:30:00.000Z",
    counterparty: { name: "Luis Pérez", identifier: { kind: "phone", value: "5534567890" } },
    ...overrides,
  }) as Transaction;

describe("BalanceCard", () => {
  it("announces the balance politely and links to the transfer flow", async () => {
    const { container } = render(<BalanceCard balance={1_248_050 as Cents} />);

    const live = screen.getByText("Saldo disponible").closest("[aria-live]");
    expect(live).toHaveAttribute("aria-live", "polite");
    expect(live).toHaveTextContent("$12,480.50");
    expect(screen.getByRole("link", { name: "Enviar dinero" })).toHaveAttribute(
      "href",
      "/transfer",
    );
    await expectNoAxeViolations(container);
  });

  it("has a skeleton that tells screen readers it is loading", () => {
    render(<BalanceCardSkeleton />);
    expect(screen.getByText("Cargando saldo…")).toBeInTheDocument();
  });
});

describe("TransactionList", () => {
  const transactions = [
    tx({ id: "t1" as Transaction["id"], direction: "incoming", amount: 50_000 as Cents }),
    tx({ id: "t2" as Transaction["id"], status: "pending", createdAt: "2026-12-16T07:00:00.000Z" }),
    tx({
      id: "t3" as Transaction["id"],
      status: "failed",
      createdAt: "2026-12-15T18:00:00.000Z",
      counterparty: {
        name: "Sofía Ramírez",
        identifier: {
          kind: "email",
          value: "sofia.ramirez@wallet.test",
        } as Transaction["counterparty"]["identifier"],
      },
    }),
  ];

  it("renders one labeled list per day, with direction, time, amount and status", async () => {
    const { container } = render(<TransactionList groups={groupByDay(transactions, NOW)} />);

    const today = screen.getByRole("region", { name: "Hoy" });
    const yesterday = screen.getByRole("region", { name: "Ayer" });
    const todayItems = within(today).getAllByRole("listitem");
    expect(todayItems).toHaveLength(2);

    expect(todayItems[0]).toHaveTextContent("Recibiste · 09:30");
    expect(todayItems[0]).toHaveTextContent("+$500.00");
    // Completed movements carry no pill: only the exceptions stand out.
    expect(todayItems[0]).not.toHaveTextContent("Completada");

    expect(todayItems[1]).toHaveTextContent("Enviaste · 01:00");
    expect(todayItems[1]).toHaveTextContent("Pendiente");
    expect(within(yesterday).getByRole("listitem")).toHaveTextContent("Sofía Ramírez");
    expect(within(yesterday).getByRole("listitem")).toHaveTextContent("Fallida");
    await expectNoAxeViolations(container);
  });

  it("has a skeleton with the requested number of rows", () => {
    const { container } = render(<TransactionListSkeleton rows={3} />);
    expect(screen.getByText("Cargando movimientos…")).toBeInTheDocument();
    expect(container.querySelectorAll(".min-h-16")).toHaveLength(3);
  });
});

describe("TransactionsEmpty", () => {
  it("explains the empty history and links to the first transfer", async () => {
    const { container } = render(<TransactionsEmpty />);
    expect(screen.getByRole("heading", { name: "Aún no tienes movimientos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Hacer mi primera transferencia" })).toHaveAttribute(
      "href",
      "/transfer",
    );
    await expectNoAxeViolations(container);
  });
});
