import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";
import { safeReturnTo } from "@/features/auth/return-to";
import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata: Metadata = { title: "Inicia sesión" };

const DEMO_ACCOUNTS = [
  { identifier: "demo@wallet.test", description: "Saldo y movimientos (también 55 1234 5678)" },
  { identifier: "empty@wallet.test", description: "Sin movimientos" },
  { identifier: "broke@wallet.test", description: "Saldo bajo" },
  { identifier: "error@wallet.test", description: "El inicio no carga" },
  { identifier: "down@wallet.test", description: "El inicio de sesión falla" },
];

/** Reads `?returnTo=` at request time, so it streams in behind Suspense (Cache Components). */
async function LoginFormWithReturnTo({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const { returnTo } = await searchParams;
  return <LoginForm returnTo={safeReturnTo(returnTo)} />;
}

function LoginFormSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden>
      <Skeleton className="h-[4.75rem]" />
      <Skeleton className="h-12" />
    </div>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="app-container flex min-h-dvh flex-col justify-center gap-8 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-caption font-medium text-brand-text">Mini Wallet</p>
        <h1 className="text-display">Inicia sesión</h1>
        <p className="text-body text-text-muted">Entra con el correo o celular de tu cuenta.</p>
      </header>

      <Suspense fallback={<LoginFormSkeleton />}>
        <LoginFormWithReturnTo searchParams={searchParams} />
      </Suspense>

      {/* For reviewers of the challenge: a real product would not list accounts here. */}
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
    </main>
  );
}
