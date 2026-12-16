import { ReceiptText } from "lucide-react";
import { ButtonLink } from "@/shared/ui/button-link";
import { EmptyState } from "@/shared/ui/empty-state";

/** A new account: explains the empty list and offers the first step. */
export function TransactionsEmpty() {
  return (
    <EmptyState
      icon={ReceiptText}
      title="Aún no tienes movimientos"
      description="Cuando envíes o recibas dinero, lo verás aquí."
      action={
        <ButtonLink href="/transfer" variant="secondary">
          Hacer mi primera transferencia
        </ButtonLink>
      }
    />
  );
}
