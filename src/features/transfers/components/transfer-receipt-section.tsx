import { notFound } from "next/navigation";
import { getTransferReceipt } from "@/server/queries/receipt";
import { TransferReceipt } from "./transfer-receipt";

/**
 * Server Component: awaits the route params inside the page's Suspense boundary, so
 * the heading and steps paint first. An unknown or foreign folio is a 404.
 */
export async function TransferReceiptSection({
  params,
}: {
  params: Promise<{ transferId: string }>;
}) {
  const { transferId } = await params;
  const receipt = await getTransferReceipt(transferId);
  if (!receipt) notFound();
  return <TransferReceipt {...receipt} />;
}
