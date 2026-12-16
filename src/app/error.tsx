"use client";

import { PageError } from "@/shared/ui/page-error";

/** An error no section boundary caught, below the root layout. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="app-container flex min-h-dvh flex-col justify-center py-10">
      <title>Algo salió mal · Mini Wallet</title>
      <PageError error={error} retry={retry} />
    </main>
  );
}
