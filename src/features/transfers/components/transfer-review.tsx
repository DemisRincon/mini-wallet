"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { TransferFormData } from "@/server/queries/transfer.types";
import { ButtonLink } from "@/shared/ui/button-link";
import { useTransferDraft, useTransferDraftHydrated } from "../draft/use-transfer-draft";
import { buildReview } from "../review";
import { TransferReviewSkeleton } from "./transfer-review-skeleton";
import { TransferSummary } from "./transfer-summary";

/**
 * Step 2. Waits for the saved draft, then either shows the summary or, when there is
 * nothing valid to review (direct visit, reset data, balance changed), goes back to
 * step 1 where the person can fix it. `replace`, so Back does not bounce here again.
 */
export function TransferReview(data: TransferFormData) {
  const router = useRouter();
  const hydrated = useTransferDraftHydrated();
  const amount = useTransferDraft((s) => s.amount);
  const contactId = useTransferDraft((s) => s.contactId);
  const review = hydrated ? buildReview(data, { amount, contactId }) : null;

  useEffect(() => {
    if (hydrated && !review) router.replace("/transfer");
  }, [hydrated, review, router]);

  if (!review) return <TransferReviewSkeleton />;

  return (
    <div className="flex flex-col gap-6">
      <TransferSummary {...review} />
      <ButtonLink href="/transfer" variant="secondary" fullWidth>
        Editar datos
      </ButtonLink>
    </div>
  );
}
