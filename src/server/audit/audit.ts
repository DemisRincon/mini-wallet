import "server-only";
import { sessionSecret } from "@/server/auth/session-cookie";
import type { AuditEntry, AuditEvent } from "./audit.types";

type Sink = (line: string) => void;

/**
 * Structured audit log (ADR-022, G8): one JSON line per security or money event, on
 * stdout, where Vercel and any log collector pick it up. The event types allow only
 * ids, amounts and codes, so personal data cannot get in by accident.
 */
export function createAuditLog({
  // The one intended use of stdout: the log collector reads audit lines from there.
  // eslint-disable-next-line no-console
  sink = (line) => console.info(line),
  now = () => new Date(),
}: { sink?: Sink; now?: () => Date } = {}) {
  return (event: AuditEvent, requestId: string | null = null): void => {
    const entry: AuditEntry = { ...event, at: now().toISOString(), requestId };
    sink(JSON.stringify({ audit: entry }));
  };
}

export const audit = createAuditLog();

const toBase64Url = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

/**
 * A keyed pseudonym (HMAC-SHA-256 with the server's secret, 96 bits): the same input
 * always gives the same value, so attempts against one account can be linked, but the
 * value cannot be reversed or guessed without the secret. Null when there is no secret
 * (production without SESSION_SECRET): logging must never be what breaks a request.
 */
export async function pseudonym(value: string, secret?: string): Promise<string | null> {
  try {
    return await keyedPseudonym(value, secret ?? sessionSecret());
  } catch {
    return null;
  }
}

async function keyedPseudonym(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`audit:${value}`));
  return toBase64Url(mac.slice(0, 12));
}
