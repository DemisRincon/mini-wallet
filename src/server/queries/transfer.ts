import "server-only";
import { verifySession } from "@/server/dal";
import { getBalance } from "./wallet";
import type { TransferFormData } from "./transfer.types";

/**
 * What the transfer form needs from the server. The balance is only for instant
 * feedback: the server checks it again, atomically, when the transfer is sent.
 */
export async function getTransferFormData(): Promise<TransferFormData> {
  const [{ userId }, balance] = await Promise.all([verifySession(), getBalance()]);
  return { senderId: userId, balance };
}
