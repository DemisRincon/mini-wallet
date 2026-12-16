import { ButtonLink } from "@/shared/ui/button-link";
import { StatusPage } from "@/shared/ui/status-page";

/** Any address that does not exist (ADR-021: the view lives in shared/ui). */
export default function NotFound() {
  return (
    <main className="app-container flex min-h-dvh flex-col justify-center py-10">
      <title>Página no encontrada · Mini Wallet</title>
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
