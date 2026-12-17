import { env } from "@/server/env";
import { getTransferReceipt } from "@/server/queries/receipt";
import { ReceiptNotFound } from "./receipt-not-found";
import { TransferReceipt } from "./transfer-receipt";

/**
 * Server Component: awaits the route params inside the page's Suspense boundary, so
 * the heading and steps paint first.
 *
 * An unknown or foreign folio renders its own message instead of calling
 * `notFound()`: thrown inside a streaming Suspense boundary, it made React abandon the
 * boundary and re-render it on the client, with an error in the console (React #419,
 * found by the E2E guard). The status was 200 either way, since streaming had begun.
 */
export async function TransferReceiptSection({
  params,
}: {
  params: Promise<{ transferId: string }>;
}) {
  const { transferId } = await params;
  const receipt = await getTransferReceipt(transferId);
  if (!receipt) return <ReceiptNotFound knownIssue={env.VERCEL} />;
  return <TransferReceipt {...receipt} />;
}
