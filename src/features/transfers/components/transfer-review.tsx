"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { TransferFormData } from "@/server/queries/transfer.types";
import type { TransferDto } from "../contracts";
import { useTransferDraft, useTransferDraftHydrated } from "../draft/use-transfer-draft";
import { buildReview } from "../review";
import { TransferConfirmation } from "./transfer-confirmation";
import { TransferReviewSkeleton } from "./transfer-review-skeleton";
import { TransferSummary } from "./transfer-summary";

/**
 * Step 2. Waits for the saved draft, then either shows the summary with "Enviar" or,
 * when there is nothing valid to review (direct visit, reset data, balance changed),
 * goes back to step 1 where the person can fix it. `replace`, so Back does not bounce
 * here again.
 *
 * After a successful send the draft is forgotten and the receipt replaces this page
 * in the history: Back leads to an empty step 1, never to a second "Enviar".
 */
export function TransferReview(data: TransferFormData) {
  const router = useRouter();
  const hydrated = useTransferDraftHydrated();
  const amount = useTransferDraft((s) => s.amount);
  const contactId = useTransferDraft((s) => s.contactId);
  const key = useTransferDraft((s) => s.idempotencyKey);
  const reset = useTransferDraft((s) => s.reset);
  const [sent, setSent] = useState(false);
  const review = hydrated ? buildReview(data, { amount, contactId }) : null;

  // Stable while the same transfer is on screen, so the submission hook keeps its state.
  const recipientId = review?.recipient.id;
  const cents = review?.amount;
  const request = useMemo(
    () =>
      recipientId === undefined || cents === undefined
        ? null
        : { key, contactId: recipientId, amount: cents },
    [key, recipientId, cents],
  );

  const onSucceeded = useCallback(
    (transfer: TransferDto) => {
      setSent(true);
      reset();
      router.replace(`/transfer/receipt/${transfer.transactionId}`);
    },
    [reset, router],
  );

  useEffect(() => {
    if (hydrated && !review && !sent) router.replace("/transfer");
  }, [hydrated, review, sent, router]);

  if (sent) {
    return (
      <p role="status" className="text-center text-body text-text-muted">
        Envío realizado. Abriendo tu comprobante…
      </p>
    );
  }
  if (!review || !request) return <TransferReviewSkeleton />;

  return (
    <div className="flex flex-col gap-6">
      <TransferSummary {...review} />
      <TransferConfirmation request={request} balance={data.balance} onSucceeded={onSucceeded} />
    </div>
  );
}
