import type { Metadata } from "next";
import { Suspense } from "react";
import { Greeting } from "@/features/wallet/components/greeting";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata: Metadata = { title: "Inicio" };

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
