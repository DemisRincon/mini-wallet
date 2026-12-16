import "server-only";
import { getServices } from "@/server/container";
import { verifySession } from "@/server/dal";
import { toContactDto } from "@/server/http/serialize";
import type { TransferFormData } from "./transfer.types";
import { getBalance } from "./wallet";

/**
 * What the transfer form needs from the server, read in parallel. The balance is only
 * for instant feedback: the server checks it again, atomically, when the transfer is sent.
 */
export async function getTransferFormData(): Promise<TransferFormData> {
  const { userId } = await verifySession();
  const [balance, contacts] = await Promise.all([
    getBalance(),
    getServices().contacts.list(userId),
  ]);
  return { senderId: userId, balance, contacts: contacts.map(toContactDto) };
}
