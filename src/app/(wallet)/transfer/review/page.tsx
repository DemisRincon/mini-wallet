import type { Metadata } from "next";
import { Suspense } from "react";
import { TransferReviewSection } from "@/features/transfers/components/transfer-review-section";
import { TransferReviewSkeleton } from "@/features/transfers/components/transfer-review-skeleton";
import { TransferSteps } from "@/features/transfers/components/transfer-steps";
import { RefreshOnReturn } from "@/shared/ui/refresh-on-return";
import { SectionErrorBoundary } from "@/shared/ui/section-error-boundary";
import { PageHeading } from "@/shared/ui/page-heading";

export const metadata: Metadata = { title: "Revisa tu envío" };

/** Step 2: the summary before confirming. Sending arrives in Phase 8. */
export default function TransferReviewPage() {
  return (
    <>
      <RefreshOnReturn />
      <PageHeading className="text-title">Revisa tu envío</PageHeading>
      <TransferSteps current={1} />
      {/* The step's content enters; the title and the steps stay put (Phase 10). */}
      <div className="animate-step-in">
        <SectionErrorBoundary title="No pudimos preparar el resumen">
          <Suspense fallback={<TransferReviewSkeleton />}>
            <TransferReviewSection />
          </Suspense>
        </SectionErrorBoundary>
      </div>
    </>
  );
}
