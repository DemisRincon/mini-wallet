import "server-only";
import { redirect } from "next/navigation";
import type { Cents } from "@/domain/money/money.types";
import type { Transaction } from "@/domain/transaction.types";
import { getServices } from "@/server/container";
import { SESSION_ENDED_URL, verifySession } from "@/server/dal";
import type { WalletUnavailable } from "@/server/services/wallet.types";

/** Movements shown on Home; the full history is paginated through the API. */
export const RECENT_TRANSACTIONS = 10;

/**
 * Data for Server Components. Services answer with `Result` (ADR-010), but a
 * component can only hand a failure to its error boundary by throwing, so this is
 * where an expected failure becomes an exception: the boundary shows ErrorState and
 * its retry re-runs the query (ADR-015). In production React hides the message;
 * the boundary never shows it anyway.
 */
function unavailable(error: WalletUnavailable): never {
  // The session is valid but its account is gone (demo data was reset).
  if (error === "ACCOUNT_NOT_FOUND") redirect(SESSION_ENDED_URL);
  throw new Error("WALLET_UNAVAILABLE");
}

export async function getBalance(): Promise<Cents> {
  const { userId } = await verifySession();
  const summary = await getServices().wallet.getSummary(userId);
  if (!summary.ok) unavailable(summary.error);
  return summary.value.balance;
}

export async function getRecentTransactions(): Promise<{ items: Transaction[]; hasMore: boolean }> {
  const { userId } = await verifySession();
  const page = await getServices().wallet.listTransactions(userId, { limit: RECENT_TRANSACTIONS });
  if (!page.ok) {
    // No cursor is sent here, so INVALID_CURSOR cannot happen; treat it as a bug.
    if (page.error === "INVALID_CURSOR")
      throw new Error("Unexpected INVALID_CURSOR without a cursor");
    unavailable(page.error);
  }
  return { items: page.value.items, hasMore: page.value.nextCursor !== null };
}
