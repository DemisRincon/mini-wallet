import { SearchX } from "lucide-react";
import { receiptMemoryIssue } from "@/features/known-issues/messages";
import { Alert } from "@/shared/ui/alert";
import { ButtonLink } from "@/shared/ui/button-link";
import { EmptyState } from "@/shared/ui/empty-state";

/**
 * A folio that does not exist or is not this person's: the same answer for both, so
 * it never reveals other people's transfers (ADR-022). On Vercel it also explains the
 * known error: the receipt may live in another instance's memory (ADR-036).
 */
export function ReceiptNotFound({ knownIssue = false }: { knownIssue?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <EmptyState
        icon={SearchX}
        title="No encontramos este comprobante"
        description="Puede que el folio esté mal escrito. Tus envíos están en los movimientos del inicio."
        action={<ButtonLink href="/home">Ver mis movimientos</ButtonLink>}
      />
      {knownIssue ? (
        <Alert tone="warning" role="status" title="Error conocido">
          {receiptMemoryIssue}
        </Alert>
      ) : null}
    </div>
  );
}
