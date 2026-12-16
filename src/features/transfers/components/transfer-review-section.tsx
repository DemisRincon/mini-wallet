import { getTransferFormData } from "@/server/queries/transfer";
import { TransferDraftProvider } from "../draft/transfer-draft-provider";
import { TransferReview } from "./transfer-review";

/** Server Component: fresh balance and contacts, so the summary never shows stale money. */
export async function TransferReviewSection() {
  const data = await getTransferFormData();
  return (
    <TransferDraftProvider ownerId={data.senderId}>
      <TransferReview {...data} />
    </TransferDraftProvider>
  );
}
