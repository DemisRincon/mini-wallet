import type { Metadata } from "next";
import { ButtonLink } from "@/shared/ui/button-link";
import { EmptyState } from "@/shared/ui/empty-state";

export const metadata: Metadata = { title: "Enviar dinero" };

// Placeholder so the Home CTA has a typed route (typedRoutes); Phase 7 builds the flow.
export default function TransferPage() {
  return (
    <EmptyState
      title="Enviar dinero"
      description="El flujo de transferencia llega en la siguiente fase."
      action={
        <ButtonLink href="/home" variant="secondary">
          Volver al inicio
        </ButtonLink>
      }
    />
  );
}
