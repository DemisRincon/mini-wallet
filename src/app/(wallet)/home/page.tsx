import type { Metadata } from "next";
import { Suspense } from "react";
import { logout } from "@/features/auth/actions";
import { getCurrentUser } from "@/server/dal";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata: Metadata = { title: "Inicio" };

async function Greeting() {
  const user = await getCurrentUser();
  return <h1 className="text-title">Hola, {user.name.split(" ")[0]}</h1>;
}

// Temporary home to close the sign-in loop; Phase 6 replaces it with balance and history.
export default function HomePage() {
  return (
    <main className="app-container flex min-h-dvh flex-col justify-center gap-6">
      <Suspense fallback={<Skeleton className="h-8 w-40" />}>
        <Greeting />
      </Suspense>
      <p className="text-body text-text-muted">
        Tu saldo y tus movimientos llegan en la siguiente fase.
      </p>
      <form action={logout}>
        <Button type="submit" variant="secondary">
          Cerrar sesión
        </Button>
      </form>
    </main>
  );
}
