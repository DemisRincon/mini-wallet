import { parseUserId } from "@/domain/shared/ids";
import type { UserId } from "@/domain/shared/ids.types";

/**
 * Session token: `userId.expiresAt.signature`, signed with HMAC-SHA256 through Web
 * Crypto (works in Node and in the proxy, no dependency). It only proves that this
 * server issued it and when it expires; it holds no secrets, so it is signed, not
 * encrypted. Pure functions: the clock and the key are parameters.
 */
export const SESSION_COOKIE = "mw_session";
/** 2 hours, without renewal: short, as expected from a money app (ADR-020, S14). */
export const SESSION_TTL_MS = 2 * 60 * 60 * 1000;

/** UTF-8 bytes. Created per call: some test environments (jsdom) define TextEncoder late. */
const utf8 = (text: string) => new TextEncoder().encode(text);

function toBase64Url(bytes: ArrayBuffer): string {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) return null;
  const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

const hmacKey = (secret: string) =>
  crypto.subtle.importKey("raw", utf8(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);

export async function createSessionToken(
  userId: UserId,
  options: { now: Date; secret: string; ttlMs?: number },
): Promise<{ token: string; expiresAt: Date }> {
  const expiresAt = new Date(options.now.getTime() + (options.ttlMs ?? SESSION_TTL_MS));
  const payload = `${userId}.${expiresAt.getTime()}`;
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(options.secret), utf8(payload));
  return { token: `${payload}.${toBase64Url(signature)}`, expiresAt };
}

/** The user of a valid, unexpired token; `null` for anything else. Never throws. */
export async function readSessionToken(
  token: string | undefined,
  options: { now: Date; secret: string },
): Promise<UserId | null> {
  const [rawUserId, rawExpiresAt, rawSignature, ...rest] = token?.split(".") ?? [];
  if (!rawUserId || !rawExpiresAt || !rawSignature || rest.length > 0) return null;

  const userId = parseUserId(rawUserId);
  const expiresAt = /^\d{1,15}$/.test(rawExpiresAt) ? Number(rawExpiresAt) : NaN;
  const signature = fromBase64Url(rawSignature);
  if (!userId.ok || Number.isNaN(expiresAt) || !signature) return null;

  // `verify` compares in constant time, unlike comparing two strings.
  const valid = await crypto.subtle.verify(
    "HMAC",
    await hmacKey(options.secret),
    signature,
    utf8(`${rawUserId}.${rawExpiresAt}`),
  );
  if (!valid || expiresAt <= options.now.getTime()) return null;
  return userId.value;
}
