import type { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentUser } from "@/server/dal";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata: Metadata = { title: "Inicio" };

async function Greeting() {
  const user = await getCurrentUser();
  return <h1 className="text-title">Hola, {user.name.split(" ")[0]}</h1>;
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<Skeleton className="h-8 w-40" />}>
        <Greeting />
      </Suspense>
      <p className="text-body text-text-muted">
        Tu saldo y tus movimientos llegan en el siguiente paso.
      </p>
    </>
  );
}
