import "server-only";
import { cacheLife, io } from "next/cache";
import { redirect } from "next/navigation";
import type { UserId } from "@/domain/shared/ids.types";
import type { User } from "@/domain/user.types";
import { currentSession } from "@/server/auth/session";
import { getServices } from "@/server/container";

/** Where an ended session goes; the login page explains why (ADR-022, G4/G5). */
export const SESSION_ENDED_URL = "/login?reason=expired";

/**
 * Data Access Layer (ADR-006): the real authorization check. `proxy.ts` only
 * redirects optimistically; every page and Server Action that touches user data
 * calls `verifySession()` first, so a missed proxy rule never exposes data.
 */
export async function verifySession(): Promise<{ userId: UserId }> {
  // Expiry needs the clock, and with Cache Components the clock is IO: `io()`
  // keeps the read out of any prerender (Next docs: functions/io). It lives here,
  // not in session.ts, so client-side tests that import the logout action never
  // load next/cache.
  await io();
  const { session, ended } = await currentSession(new Date());
  // A cookie that no longer works (idle, revoked, expired) says so on the login page;
  // the proxy lets that URL through and clears the cookie, so there is no loop.
  if (!session) redirect(ended ? SESSION_ENDED_URL : "/login");
  return { userId: session.userId };
}

/**
 * The signed-in user, for the app shell. `use cache: private` lets it read the
 * cookie while keeping the result only in this browser's router cache, never on
 * the server. `redirect()` throws, so only a resolved user is cached.
 */
export async function getCurrentUser(): Promise<Pick<User, "name" | "identifier">> {
  "use cache: private";
  cacheLife({ stale: 60 });

  const { userId } = await verifySession();
  const user = await getServices().auth.findUser(userId);
  // A valid token for an account that no longer exists (the demo data was reset).
  if (!user) redirect(SESSION_ENDED_URL);
  return { name: user.name, identifier: user.identifier };
}
