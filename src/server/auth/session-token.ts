import { parseUserId } from "@/domain/shared/ids";
import type { UserId } from "@/domain/shared/ids.types";
import type { SessionClaims } from "./session-token.types";

/**
 * Session token: `userId.sid.issuedAt.expiresAt.signature`, signed with HMAC-SHA256
 * through Web Crypto (works in Node and in the proxy, no dependency). It proves that
 * this server issued it and until when it is valid; it holds no secrets, so it is
 * signed, not encrypted. Pure functions: the clock and the key are parameters.
 */
export const SESSION_COOKIE = "mw_session";
/** Inactivity limit: 15 minutes without activity ends the session (ADR-022 G4, S14). */
export const SESSION_IDLE_MS = 15 * 60 * 1000;
/** Absolute limit: 2 hours after sign-in, even with constant activity (S14). */
export const SESSION_MAX_MS = 2 * 60 * 60 * 1000;

/** UTF-8 bytes. Created per call: some test environments (jsdom) define TextEncoder late. */
const utf8 = (text: string) => new TextEncoder().encode(text);

function toBase64Url(bytes: ArrayBuffer | Uint8Array<ArrayBuffer>): string {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> | null {
  // A length of 4n+1 is never valid base64, and atob would throw on it.
  if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length % 4 === 1) return null;
  const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

const hmacKey = (secret: string) =>
  crypto.subtle.importKey("raw", utf8(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);

const SID = /^[A-Za-z0-9_-]{22}$/;
const TIME = /^\d{1,15}$/;

/** 128 random bits, base64url: unguessable, and safe inside the dotted token. */
export function newSessionId(): string {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(16)));
}

/** Idle expiry from `now`, capped by the absolute limit. */
export function nextExpiry(issuedAt: number, now: number): number {
  return Math.min(now + SESSION_IDLE_MS, issuedAt + SESSION_MAX_MS);
}

/** Signs claims into a token. Used at sign-in and to renew on activity. */
export async function signSessionToken(claims: SessionClaims, secret: string): Promise<string> {
  const payload = `${claims.userId}.${claims.sid}.${claims.issuedAt}.${claims.expiresAt}`;
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), utf8(payload));
  return `${payload}.${toBase64Url(signature)}`;
}

/** A new session for `userId`, starting `now`. */
export async function createSessionToken(
  userId: UserId,
  options: { now: Date; secret: string },
): Promise<{ token: string; claims: SessionClaims }> {
  const issuedAt = options.now.getTime();
  const claims = {
    userId,
    sid: newSessionId(),
    issuedAt,
    expiresAt: nextExpiry(issuedAt, issuedAt),
  };
  return { token: await signSessionToken(claims, options.secret), claims };
}

/**
 * The claims of an authentic token, whether or not it expired; `null` for anything
 * forged or malformed. Never throws. Separate from `isLive` so the proxy can tell
 * "your session ended" from "you never signed in".
 */
export async function verifySessionToken(
  token: string | undefined,
  secret: string,
): Promise<SessionClaims | null> {
  const [rawUserId, sid, rawIssuedAt, rawExpiresAt, rawSignature, ...rest] =
    token?.split(".") ?? [];
  if (!rawUserId || !sid || !rawIssuedAt || !rawExpiresAt || !rawSignature || rest.length > 0) {
    return null;
  }
  const userId = parseUserId(rawUserId);
  const signature = fromBase64Url(rawSignature);
  if (!userId.ok || !SID.test(sid) || !TIME.test(rawIssuedAt) || !TIME.test(rawExpiresAt)) {
    return null;
  }
  if (!signature) return null;

  // `verify` compares in constant time, unlike comparing two strings.
  const valid = await crypto.subtle.verify(
    "HMAC",
    await hmacKey(secret),
    signature,
    utf8(`${rawUserId}.${sid}.${rawIssuedAt}.${rawExpiresAt}`),
  );
  if (!valid) return null;
  return {
    userId: userId.value,
    sid,
    issuedAt: Number(rawIssuedAt),
    expiresAt: Number(rawExpiresAt),
  };
}

/** Within both limits at `now`. A token from the future is not trusted either. */
export function isLive(claims: SessionClaims, now: Date): boolean {
  const time = now.getTime();
  return (
    claims.issuedAt <= time && time < claims.expiresAt && time < claims.issuedAt + SESSION_MAX_MS
  );
}

/** The claims of an authentic, live token; `null` for anything else. Never throws. */
export async function readSessionToken(
  token: string | undefined,
  options: { now: Date; secret: string },
): Promise<SessionClaims | null> {
  const claims = await verifySessionToken(token, options.secret);
  return claims && isLive(claims, options.now) ? claims : null;
}
