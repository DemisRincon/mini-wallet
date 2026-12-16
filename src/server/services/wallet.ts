import "server-only";
import type { Cents } from "@/domain/money/money";
import type { UserId } from "@/domain/shared/ids";
import { err, ok, type Result } from "@/domain/shared/result";
import type { Transaction } from "@/domain/transaction.types";
import type { User } from "@/domain/user.types";
import type { Delay } from "@/server/mock/latency";
import type { Page, UserRepository, WalletRepository } from "@/server/repositories/ports";

type Unavailable = "ACCOUNT_NOT_FOUND" | "SERVICE_UNAVAILABLE";

export function createWalletService(deps: {
  users: UserRepository;
  wallet: WalletRepository;
  delay: Delay;
}) {
  async function available(userId: UserId): Promise<Result<User, Unavailable>> {
    await deps.delay();
    const account = await deps.users.findById(userId);
    if (!account) return err("ACCOUNT_NOT_FOUND");
    // error@wallet.test: lets the demo show the home error state on purpose.
    if (account.simulate.homeFailure) return err("SERVICE_UNAVAILABLE");
    return ok(account.user);
  }

  return {
    async getSummary(userId: UserId): Promise<Result<{ user: User; balance: Cents }, Unavailable>> {
      const user = await available(userId);
      if (!user.ok) return user;
      return ok({ user: user.value, balance: await deps.wallet.getBalance(userId) });
    },

    async listTransactions(
      userId: UserId,
      page: { cursor?: string | null; limit: number },
    ): Promise<Result<Page<Transaction>, Unavailable | "INVALID_CURSOR">> {
      const user = await available(userId);
      if (!user.ok) return user;
      return deps.wallet.listTransactions(userId, page);
    },
  };
}
