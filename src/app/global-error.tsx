"use client";

import { PageError } from "@/shared/ui/page-error";
import "./globals.css";

/**
 * An error in the root layout itself. It replaces the whole document, so it brings
 * its own `<html lang="es-MX">`, styles and title (Next: no metadata here).
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es-MX" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <title>Algo salió mal · Mini Wallet</title>
        <main className="app-container flex min-h-dvh flex-col justify-center py-10">
          <PageError error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
