import type { Metadata } from "next";
import { Suspense } from "react";
import { TransferFormSection } from "@/features/transfers/components/transfer-form-section";
import { TransferFormSkeleton } from "@/features/transfers/components/transfer-form-skeleton";
import { TransferSteps } from "@/features/transfers/components/transfer-steps";
import { RefreshOnReturn } from "@/shared/ui/refresh-on-return";
import { SectionErrorBoundary } from "@/shared/ui/section-error-boundary";
import { PageHeading } from "@/shared/ui/page-heading";

export const metadata: Metadata = { title: "Enviar dinero" };

/** Step 1: amount and recipient. The static shell paints at once; the form streams in. */
export default function TransferPage() {
  return (
    <>
      <RefreshOnReturn />
      <PageHeading className="text-title">Enviar dinero</PageHeading>
      <TransferSteps current={0} />
      {/* The step's content enters; the title and the steps stay put (Phase 10). */}
      <div className="animate-step-in">
        <SectionErrorBoundary title="No pudimos preparar el envío">
          <Suspense fallback={<TransferFormSkeleton />}>
            <TransferFormSection />
          </Suspense>
        </SectionErrorBoundary>
      </div>
    </>
  );
}
