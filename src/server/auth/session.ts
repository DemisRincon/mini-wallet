import "server-only";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { UserId } from "@/domain/shared/ids.types";
import { env } from "@/server/env";
import { createSessionToken, readSessionToken, SESSION_COOKIE } from "./session-token";

/** Public on purpose: only used when SESSION_SECRET is missing outside production. */
const DEVELOPMENT_SECRET = "mini-wallet-development-only-session-key";

export function sessionSecret(): string {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  // Checked per request, not at startup, so `next build` works without the secret.
  if (env.NODE_ENV === "production") throw new Error("SESSION_SECRET is required in production");
  return DEVELOPMENT_SECRET;
}

/**
 * Cookie flags (ADR-006, PLAN §2.6): unreadable from JavaScript, not sent on
 * cross-site POSTs, HTTPS-only in production, and gone when the token expires.
 */
export function sessionCookieOptions(expiresAt: Date, nodeEnv: string = env.NODE_ENV) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: nodeEnv === "production",
    path: "/",
    expires: expiresAt,
  } as const;
}

/** Signs in: writes the session cookie. Only from a Server Action or Route Handler. */
export async function createSession(userId: UserId, now: Date = new Date()): Promise<void> {
  const { token, expiresAt } = await createSessionToken(userId, { now, secret: sessionSecret() });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
}

/** Signs out: removes the session cookie. Only from a Server Action or Route Handler. */
export async function deleteSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The signed-in user of the current request (Server Components, Server Actions), or `null`. */
export async function currentSessionUserId(now: Date = new Date()): Promise<UserId | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return readSessionToken(token, { now, secret: sessionSecret() });
}

/** Same check for Route Handlers, which receive the request explicitly. */
export function readSession(request: NextRequest, now: Date = new Date()): Promise<UserId | null> {
  return readSessionToken(request.cookies.get(SESSION_COOKIE)?.value, {
    now,
    secret: sessionSecret(),
  });
}
