import "server-only";
import { cookies, headers } from "next/headers";
import type { NextRequest } from "next/server";
import type { UserId } from "@/domain/shared/ids.types";
import { getServices } from "@/server/container";
import { sessionCookieOptions, sessionSecret } from "./session-cookie";
import { createSessionToken, isLive, SESSION_COOKIE, verifySessionToken } from "./session-token";
import type { SessionClaims } from "./session-token.types";

/** Signs in: registers the session on the server and writes the cookie. */
export async function createSession(userId: UserId, now: Date = new Date()): Promise<void> {
  const jar = await cookies();
  // A new sign-in ends the session this browser had, so an old copy of its token
  // stops working too (ADR-022, G5).
  const previous = await verifySessionToken(jar.get(SESSION_COOKIE)?.value, sessionSecret());
  if (previous) await getServices().auth.endSession(previous, now);

  const { token, claims } = await createSessionToken(userId, { now, secret: sessionSecret() });
  await getServices().auth.startSession(claims.sid, userId, now);
  const host = (await headers()).get("host");
  jar.set(SESSION_COOKIE, token, sessionCookieOptions(claims.issuedAt, { host }));
}

/**
 * Signs out: revokes the session on the server, then removes the cookie (ADR-022, G5).
 * Returns whose session it was, for the audit log (G8); null when there was none.
 */
export async function deleteSession(now: Date = new Date()): Promise<UserId | null> {
  const jar = await cookies();
  const claims = await verifySessionToken(jar.get(SESSION_COOKIE)?.value, sessionSecret());
  if (claims) await getServices().auth.endSession(claims, now);
  jar.delete(SESSION_COOKIE);
  return claims?.userId ?? null;
}

/** Authentic, live and not revoked: the full check (DAL and Route Handlers). */
async function active(claims: SessionClaims | null, now: Date): Promise<SessionClaims | null> {
  if (!claims || !isLive(claims, now)) return null;
  return (await getServices().auth.isSessionActive(claims.sid)) ? claims : null;
}

/**
 * The session of the current request (Server Components, Server Actions).
 * `ended` is true when an authentic token is there but no longer works (idle,
 * revoked, past its limit): the app then says so instead of a bare login page. A
 * forged or missing cookie is simply "signed out".
 */
export async function currentSession(
  now: Date,
): Promise<{ session: SessionClaims | null; ended: boolean }> {
  const claims = await verifySessionToken(
    (await cookies()).get(SESSION_COOKIE)?.value,
    sessionSecret(),
  );
  const session = await active(claims, now);
  return { session, ended: claims !== null && session === null };
}

/** Same full check for Route Handlers, which receive the request explicitly. */
export async function readSession(
  request: NextRequest,
  now: Date = new Date(),
): Promise<SessionClaims | null> {
  const claims = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value,
    sessionSecret(),
  );
  return active(claims, now);
}
