import { getTransferFormData } from "@/server/queries/transfer";
import { TransferDraftProvider } from "../draft/transfer-draft-provider";
import { TransferForm } from "./transfer-form";

/** Server Component: reads the session and balance, then hands them to the client form. */
export async function TransferFormSection() {
  const data = await getTransferFormData();
  return (
    <TransferDraftProvider ownerId={data.senderId}>
      <TransferForm {...data} />
    </TransferDraftProvider>
  );
}
