import { NextResponse, type NextRequest } from "next/server";
import { peekSession, renewedSessionCookie } from "@/server/auth/session-cookie";
import { SESSION_COOKIE } from "@/server/auth/session-token";
import { contentSecurityPolicy, newNonce } from "@/server/security/csp";

const CSP_HEADER = "Content-Security-Policy";

/** Pages that need a session. The DAL still checks on every page and action (ADR-006). */
const WALLET_PREFIXES = ["/home", "/transfer"];

const isWalletPath = (pathname: string) =>
  WALLET_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

/**
 * Optimistic redirects before anything renders. Checks the cookie's signature and
 * expiry only; revocation and authorization are the DAL's job (ADR-006).
 *
 * - Signed out on a wallet page → `/login?returnTo=…` (307, no shell streamed first).
 * - A session that ended (idle or too old) → the same, with `reason=expired`, and the
 *   cookie is cleared so the login page can explain it (ADR-022, G4).
 * - `/login?reason=expired` is always let through, never bounced back to /home: the
 *   DAL sends a revoked session there, and that would loop. The cookie is cleared,
 *   except when another site sent the person there with a live session: a link
 *   elsewhere must not sign anyone out (ADR-037).
 * - A live session on a page is activity: its idle expiry moves forward.
 * - Every page gets a Content-Security-Policy with a fresh nonce (ADR-029, G1). Next
 *   reads it from the request header and puts it on its own scripts.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const now = new Date();
  const { session, ended } = await peekSession(request, now);

  if (pathname === "/login" && searchParams.get("reason") === "expired") {
    const response = withCsp(request);
    return session && isCrossSite(request) ? response : clearSession(response);
  }

  if (pathname === "/") {
    return NextResponse.redirect(new URL(session ? "/home" : "/login", request.url));
  }

  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  if (isWalletPath(pathname) && !session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("returnTo", `${pathname}${search}`);
    if (ended) login.searchParams.set("reason", "expired");
    const response = NextResponse.redirect(login);
    return ended ? clearSession(response) : response;
  }

  const response = withCsp(request);
  if (session && isWalletPath(pathname)) {
    const { name, value, options } = await renewedSessionCookie(
      session,
      now,
      request.headers.get("host"),
    );
    response.cookies.set(name, value, options);
  }
  return response;
}

/** Lets the request through with this request's CSP, on the request (for Next) and the response. */
function withCsp(request: NextRequest): NextResponse {
  const policy = contentSecurityPolicy(newNonce(), { dev: process.env.NODE_ENV === "development" });
  const headers = new Headers(request.headers);
  headers.set(CSP_HEADER, policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set(CSP_HEADER, policy);
  return response;
}

/**
 * Sec-Fetch-Site says who started the navigation. Our own redirects are same-origin,
 * a typed URL is "none". A browser that does not send it keeps the old behavior.
 */
function isCrossSite(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");
  return site !== null && site !== "same-origin" && site !== "none";
}

function clearSession(response: NextResponse): NextResponse {
  response.cookies.delete(SESSION_COOKIE);
  return response;
}

export const config = {
  // Every page (for the CSP). Not the API (`/api` and below), which answers JSON and
  // its own 401s, nor Next's static files and the favicon. Exact prefixes: a page
  // named `/apidocs` or ending in `.txt` still gets the CSP (ADR-037).
  matcher: ["/((?!api(?:/|$)|_next/static/|_next/image|favicon\\.ico$).*)"],
};
