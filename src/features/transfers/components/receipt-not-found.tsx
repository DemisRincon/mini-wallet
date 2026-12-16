import { SearchX } from "lucide-react";
import { ButtonLink } from "@/shared/ui/button-link";
import { EmptyState } from "@/shared/ui/empty-state";

/**
 * A folio that does not exist or is not this person's: the same answer for both, so
 * it never reveals other people's transfers (ADR-022).
 */
export function ReceiptNotFound() {
  return (
    <EmptyState
      icon={SearchX}
      title="No encontramos este comprobante"
      description="Puede que el folio esté mal escrito. Tus envíos están en los movimientos del inicio."
      action={<ButtonLink href="/home">Ver mis movimientos</ButtonLink>}
    />
  );
}
