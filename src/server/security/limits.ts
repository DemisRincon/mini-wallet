import "server-only";
import { createRateLimiter } from "./rate-limit";
import type { RateLimiter } from "./rate-limit.types";

const MINUTE = 60_000;

/**
 * Limits for the endpoints an attacker would hammer (ADR-022, G2). Values are
 * generous for a person and tight for a script:
 * - login per IP: 20 attempts a minute (people behind one NAT still fit);
 * - failed logins per identifier: 5 every 15 minutes (stops guessing one account
 *   from many IPs);
 * - transfers per user: 30 a minute (nobody sends money that fast by hand);
 * - new contacts per user: 20 a minute (adding a contact says whether an account
 *   exists, which P2P needs; the limit stops using it to scan for accounts).
 */
function createLimits() {
  return {
    loginPerIp: createRateLimiter({ limit: 20, windowMs: MINUTE }),
    loginFailuresPerIdentifier: createRateLimiter({ limit: 5, windowMs: 15 * MINUTE }),
    transfersPerUser: createRateLimiter({ limit: 30, windowMs: MINUTE }),
    contactsPerUser: createRateLimiter({ limit: 20, windowMs: MINUTE }),
  } satisfies Record<string, RateLimiter>;
}

export type Limits = ReturnType<typeof createLimits>;
const store = globalThis as typeof globalThis & { __miniWalletLimits?: Limits };

/** Shared across requests of this instance; survives hot reloads like the mock DB. */
export function getLimits(): Limits {
  store.__miniWalletLimits ??= createLimits();
  return store.__miniWalletLimits;
}

/** Tests start every case with empty counters. */
export function resetLimits(): void {
  store.__miniWalletLimits = createLimits();
}

/** "1 minuto", "15 minutos": rounded up, never "0 minutos". */
export function minutesText(retryAfterMs: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterMs / MINUTE));
  return `${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;
}
