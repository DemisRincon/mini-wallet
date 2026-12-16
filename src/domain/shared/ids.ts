import type { Brand } from "./brand.types";
import { err, ok, type Result } from "./result";

export type UserId = Brand<string, "UserId">;
export type ContactId = Brand<string, "ContactId">;
export type TransferId = Brand<string, "TransferId">;
export type IdempotencyKey = Brand<string, "IdempotencyKey">;

export type InvalidId = "INVALID_ID";
export type InvalidIdempotencyKey = "INVALID_IDEMPOTENCY_KEY";

// Letters, digits, "_" and "-": safe in URLs, logs and cache keys.
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function parseId<Id extends string>(raw: string): Result<Id, InvalidId> {
  const value = raw.trim();
  // The cast is the single place where a validated string becomes a branded id.
  return ID_PATTERN.test(value) ? ok(value as Id) : err("INVALID_ID");
}

export const parseUserId = (raw: string) => parseId<UserId>(raw);
export const parseContactId = (raw: string) => parseId<ContactId>(raw);
export const parseTransferId = (raw: string) => parseId<TransferId>(raw);

/** Keys are generated with `crypto.randomUUID()` on the client (ADR-012). */
export function parseIdempotencyKey(raw: string): Result<IdempotencyKey, InvalidIdempotencyKey> {
  const value = raw.trim().toLowerCase();
  return UUID_V4_PATTERN.test(value) ? ok(value as IdempotencyKey) : err("INVALID_IDEMPOTENCY_KEY");
}
