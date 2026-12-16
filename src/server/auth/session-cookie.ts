import "server-only";
import type { NextRequest } from "next/server";
import { env } from "@/server/env";
import {
  isLive,
  nextExpiry,
  SESSION_COOKIE,
  SESSION_MAX_MS,
  signSessionToken,
  verifySessionToken,
} from "./session-token";
import type { SessionClaims } from "./session-token.types";

// Cookie and token helpers that need no database, so `proxy.ts` can use them
// without loading the services. The registry checks live in `session.ts`.

/** Public on purpose: only used when SESSION_SECRET is missing outside production. */
const DEVELOPMENT_SECRET = "mini-wallet-development-only-session-key";

export function sessionSecret(): string {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  // Checked per request, not at startup, so `next build` works without the secret.
  if (env.NODE_ENV === "production") throw new Error("SESSION_SECRET is required in production");
  return DEVELOPMENT_SECRET;
}

/**
 * Whether the request's host is this same machine: `localhost` (and `*.localhost`),
 * `127.0.0.1` or `[::1]`, with or without a port.
 */
export function isLoopbackHost(host: string | null | undefined): boolean {
  if (!host) return false;
  const name = host.startsWith("[") ? host.slice(0, host.indexOf("]") + 1) : host.split(":")[0];
  return (
    name === "localhost" ||
    name?.endsWith(".localhost") === true ||
    name === "127.0.0.1" ||
    name === "[::1]"
  );
}

/**
 * Cookie flags (ADR-006, ADR-022): unreadable from JavaScript, not sent on cross-site
 * POSTs, HTTPS-only in production. The cookie lives until the absolute limit, while
 * the token inside carries the 15-minute idle expiry: an idle session is therefore
 * still recognizable, so the app can say "your session ended" instead of acting as
 * if the person never signed in.
 *
 * `Secure` is left off for a production build served on this same machine
 * (`bun start` at http://localhost), which is how the challenge is run. WebKit
 * (Safari) drops a Secure cookie on http://localhost, so sign-in would not stick
 * there; Chrome accepts it. A loopback address never leaves the machine, and
 * Vercel's hosts are never loopback, so there it is always Secure (ADR-022; found
 * by the WebKit E2E run, ADR-030). A forged Host only changes the attacker's own
 * cookie: a victim's browser sends the real host.
 */
export function sessionCookieOptions(
  issuedAt: number,
  { host, nodeEnv = env.NODE_ENV }: { host: string | null | undefined; nodeEnv?: string },
) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: nodeEnv === "production" && !isLoopbackHost(host),
    path: "/",
    expires: new Date(issuedAt + SESSION_MAX_MS),
  } as const;
}

/**
 * Signature and expiry only, no registry lookup: for the proxy, which redirects
 * optimistically and may run where the registry is not shared. `ended` is true when
 * a genuine token is there but no longer live.
 */
export async function peekSession(
  request: NextRequest,
  now: Date = new Date(),
): Promise<{ session: SessionClaims | null; ended: boolean }> {
  const claims = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value,
    sessionSecret(),
  );
  if (!claims) return { session: null, ended: false };
  return isLive(claims, now) ? { session: claims, ended: false } : { session: null, ended: true };
}

/** The same session with its idle expiry moved forward: activity keeps it alive (G4). */
export async function renewedSessionCookie(
  claims: SessionClaims,
  now: Date,
  host: string | null | undefined,
) {
  const renewed = { ...claims, expiresAt: nextExpiry(claims.issuedAt, now.getTime()) };
  return {
    name: SESSION_COOKIE,
    value: await signSessionToken(renewed, sessionSecret()),
    options: sessionCookieOptions(claims.issuedAt, { host }),
  };
}

/** `Set-Cookie` header value for a renewed session, for responses built by hand. */
export async function renewedSessionHeader(
  claims: SessionClaims,
  now: Date,
  host: string | null | undefined,
): Promise<string> {
  const { name, value, options } = await renewedSessionCookie(claims, now, host);
  return [
    `${name}=${value}`,
    `Path=${options.path}`,
    `Expires=${options.expires.toUTCString()}`,
    "HttpOnly",
    "SameSite=Lax",
    ...(options.secure ? ["Secure"] : []),
  ].join("; ");
}
