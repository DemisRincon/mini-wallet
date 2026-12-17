import "server-only";
import type { Identifier } from "@/domain/identity/identifier.types";
import type { UserId } from "@/domain/shared/ids.types";
import { err, ok } from "@/domain/shared/result";
import type { Result } from "@/domain/shared/result.types";
import type { User } from "@/domain/user.types";
import type { Delay } from "@/server/mock/latency.types";
import type { SessionRepository, UserRepository } from "@/server/repositories/ports.types";
import type { LoginError } from "./auth.types";

/** Mock authentication: the identifier is enough (ADR-020, S7). */
export function createAuthService(deps: {
  users: UserRepository;
  sessions: SessionRepository;
  delay: Delay;
}) {
  return {
    async authenticate(identifier: Identifier): Promise<Result<User, LoginError>> {
      await deps.delay();
      const account = await deps.users.findByIdentifier(identifier);
      if (!account) return err("ACCOUNT_NOT_FOUND");
      // jorge.salas@wallet.test: lets the demo show a failing sign-in on purpose.
      if (account.simulate.loginFailure) return err("SERVICE_UNAVAILABLE");
      return ok(account.user);
    },

    /** Registers a sign-in so it can be revoked later (ADR-022, G5). */
    startSession(sid: string, userId: UserId, issuedAt: Date): Promise<void> {
      return deps.sessions.create(sid, { userId, issuedAt });
    },

    /** Sign-out: the token stops working on the server, not only in this browser. */
    endSession(sid: string, at: Date): Promise<void> {
      return deps.sessions.revoke(sid, at);
    },

    /** Not revoked. No delay: it runs on every authenticated request. */
    async isSessionActive(sid: string): Promise<boolean> {
      return !(await deps.sessions.isRevoked(sid));
    },

    /** The account behind a verified session, or `null` if it no longer exists. */
    async findUser(userId: UserId): Promise<User | null> {
      return (await deps.users.findById(userId))?.user ?? null;
    },
  };
}
