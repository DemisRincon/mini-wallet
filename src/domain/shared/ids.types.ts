import type { Brand } from "./brand.types";

export type UserId = Brand<string, "UserId">;

export type ContactId = Brand<string, "ContactId">;

export type TransferId = Brand<string, "TransferId">;

export type IdempotencyKey = Brand<string, "IdempotencyKey">;

export type InvalidId = "INVALID_ID";

export type InvalidIdempotencyKey = "INVALID_IDEMPOTENCY_KEY";
