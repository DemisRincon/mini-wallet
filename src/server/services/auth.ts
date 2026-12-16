import "server-only";
import type { Identifier } from "@/domain/identity/identifier";
import type { UserId } from "@/domain/shared/ids";
import { err, ok, type Result } from "@/domain/shared/result";
import type { User } from "@/domain/user.types";
import type { Delay } from "@/server/mock/latency";
import type { UserRepository } from "@/server/repositories/ports";

export type LoginError = "ACCOUNT_NOT_FOUND" | "SERVICE_UNAVAILABLE";

/** Mock authentication: the identifier is enough (ADR-020, S7). */
export function createAuthService(deps: { users: UserRepository; delay: Delay }) {
  return {
    async authenticate(identifier: Identifier): Promise<Result<User, LoginError>> {
      await deps.delay();
      const account = await deps.users.findByIdentifier(identifier);
      if (!account) return err("ACCOUNT_NOT_FOUND");
      // down@wallet.test: lets the demo show a failing sign-in on purpose.
      if (account.simulate.loginFailure) return err("SERVICE_UNAVAILABLE");
      return ok(account.user);
    },

    /** The account behind a verified session, or `null` if it no longer exists. */
    async findUser(userId: UserId): Promise<User | null> {
      return (await deps.users.findById(userId))?.user ?? null;
    },
  };
}
