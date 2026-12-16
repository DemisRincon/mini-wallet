import type { Metadata } from "next";
import { Suspense } from "react";
import { TransferReceiptSection } from "@/features/transfers/components/transfer-receipt-section";
import { TransferReceiptSkeleton } from "@/features/transfers/components/transfer-receipt-skeleton";
import { TransferSteps } from "@/features/transfers/components/transfer-steps";
import { SectionErrorBoundary } from "@/shared/ui/section-error-boundary";
import { PageHeading } from "@/shared/ui/page-heading";

export const metadata: Metadata = { title: "Comprobante" };

/**
 * Step 3: the receipt, rendered on the server from the stored transfer. The params
 * are awaited inside the Suspense boundary, so the heading is part of the static shell.
 */
export default function TransferReceiptPage({
  params,
}: PageProps<"/transfer/receipt/[transferId]">) {
  return (
    <>
      <PageHeading className="text-title">Comprobante</PageHeading>
      <TransferSteps current={2} />
      {/* The step's content enters; the title and the steps stay put (Phase 10). */}
      <div className="animate-step-in">
        <SectionErrorBoundary title="No pudimos cargar el comprobante">
          <Suspense fallback={<TransferReceiptSkeleton />}>
            <TransferReceiptSection params={params} />
          </Suspense>
        </SectionErrorBoundary>
      </div>
    </>
  );
}
