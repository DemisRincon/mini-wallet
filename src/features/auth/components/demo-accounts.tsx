import { Card } from "@/shared/ui/card";

/** Seed accounts (server/db/seed.ts) and the state each one shows. */
const DEMO_ACCOUNTS = [
  { identifier: "demo@wallet.test", description: "Saldo y movimientos (también 55 1234 5678)" },
  { identifier: "empty@wallet.test", description: "Sin movimientos" },
  { identifier: "broke@wallet.test", description: "Saldo bajo" },
  { identifier: "error@wallet.test", description: "El inicio no carga" },
  { identifier: "down@wallet.test", description: "El inicio de sesión falla" },
] as const;

/** For reviewers of the challenge; a real product would not list accounts (ADR-020, S15). */
export function DemoAccounts() {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-body font-semibold">Cuentas de prueba</h2>
      <ul className="flex flex-col gap-2">
        {DEMO_ACCOUNTS.map((account) => (
          <li key={account.identifier} className="flex flex-col">
            <span className="text-caption font-medium text-text">{account.identifier}</span>
            <span className="text-caption text-text-muted">{account.description}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
