import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/server/auth/session";

/** Pages that need a session. The DAL still checks on every page and action (ADR-006). */
const WALLET_PREFIXES = ["/home", "/transfer"];

const isWalletPath = (pathname: string) =>
  WALLET_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

/**
 * Optimistic redirects before anything renders: verifies the cookie signature and
 * expiry (no database), so a signed-out visit to /home answers 307 to /login instead
 * of streaming a shell first. Authorization is not decided here: the DAL does it.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = (await readSession(request)) !== null;

  if (pathname === "/") {
    return NextResponse.redirect(new URL(signedIn ? "/home" : "/login", request.url));
  }

  if (pathname === "/login" && signedIn) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  if (isWalletPath(pathname) && !signedIn) {
    const login = new URL("/login", request.url);
    login.searchParams.set("returnTo", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  // Only the pages that redirect; API routes answer 401 problems themselves.
  matcher: ["/", "/login", "/home/:path*", "/transfer/:path*"],
};
