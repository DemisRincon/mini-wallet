import "server-only";
import type { NextRequest } from "next/server";
import type { UserId } from "@/domain/shared/ids";
import { env } from "@/server/env";
import { readSessionToken, SESSION_COOKIE } from "./session-token";

/** Public on purpose: only used when SESSION_SECRET is missing outside production. */
const DEVELOPMENT_SECRET = "mini-wallet-development-only-session-key";

export function sessionSecret(): string {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  // Checked per request, not at startup, so `next build` works without the secret.
  if (env.NODE_ENV === "production") throw new Error("SESSION_SECRET is required in production");
  return DEVELOPMENT_SECRET;
}

/** The signed-in user of this request, or `null`. The cookie is written by login (Fase 5). */
export function readSession(request: NextRequest, now: Date = new Date()): Promise<UserId | null> {
  return readSessionToken(request.cookies.get(SESSION_COOKIE)?.value, {
    now,
    secret: sessionSecret(),
  });
}
