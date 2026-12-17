import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/**
 * Password hashing (ADR-034). scrypt is in Node's standard library: memory-hard, with
 * a random salt per password, so no extra dependency is needed. Stored as
 * `scrypt$N$r$p$salt$hash` (base64url) so the parameters can change later.
 */
const PARAMS = { N: 16_384, r: 8, p: 1 } as const;
const KEY_LENGTH = 32;
const PREFIX = "scrypt";

function derive(
  password: string,
  salt: Buffer,
  params: { N: number; r: number; p: number },
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFC"), salt, KEY_LENGTH, params, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

export async function hashPassword(password: string, salt: Buffer = randomBytes(16)) {
  const key = await derive(password, salt, PARAMS);
  return [
    PREFIX,
    PARAMS.N,
    PARAMS.r,
    PARAMS.p,
    salt.toString("base64url"),
    key.toString("base64url"),
  ].join("$");
}

/** Constant-time comparison. A malformed stored value never matches. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [prefix, n, r, p, salt, hash, ...rest] = stored.split("$");
  if (prefix !== PREFIX || !n || !r || !p || !salt || !hash || rest.length > 0) return false;
  const params = { N: Number(n), r: Number(r), p: Number(p) };
  if (![params.N, params.r, params.p].every(Number.isSafeInteger)) return false;
  const expected = Buffer.from(hash, "base64url");
  if (expected.length !== KEY_LENGTH) return false;
  const actual = await derive(password, Buffer.from(salt, "base64url"), params);
  return timingSafeEqual(actual, expected);
}

/**
 * Hash checked when the account does not exist, so an unknown identifier takes as
 * long as a wrong password and the timing does not say who has an account (G3).
 * Its password is random and thrown away: it never matches.
 */
export const DECOY_PASSWORD_HASH =
  "scrypt$16384$8$1$il2GPONMtyOK2Y1RxaKWFg$O5iJbVpFmbJrg7cAGjw6BLiqkko2zGrp56OA6emBVU4";
