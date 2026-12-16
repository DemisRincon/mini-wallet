import type { Metadata } from "next";
import { ButtonLink } from "@/shared/ui/button-link";
import { StatusPage } from "@/shared/ui/status-page";

/**
 * Through the root layout's template: "Página no encontrada · Mini Wallet". A React
 * `<title>` here added a second one next to the layout's default.
 */
export const metadata: Metadata = { title: "Página no encontrada" };

/** Any address that does not exist (ADR-021: the view lives in shared/ui). */
export default function NotFound() {
  return (
    <main className="app-container flex min-h-dvh flex-col justify-center py-10">
      <StatusPage
        title="No encontramos esta página"
        description="Revisa la dirección o vuelve al inicio."
        actions={
          <ButtonLink href="/home" size="lg" fullWidth>
            Ir al inicio
          </ButtonLink>
        }
      />
    </main>
  );
}
