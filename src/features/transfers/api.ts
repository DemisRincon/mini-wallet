import { requestJson } from "@/shared/api/client";
import { IDEMPOTENCY_HEADER, transferDto } from "./contracts";
import type { TransferRequest } from "./submission.types";

/**
 * POST /api/transfers. The idempotency key goes in a header (ADR-012): sending the same
 * request again, after a network error or a timeout, never charges twice.
 */
export function sendTransfer({ key, contactId, amount }: TransferRequest) {
  return requestJson("/api/transfers", transferDto, {
    method: "POST",
    body: { contactId, amount },
    headers: { [IDEMPOTENCY_HEADER]: key },
  });
}

/** GET /api/transfers/:key. 200 means it went through; NOT_FOUND, that it did not. */
export function getTransferStatus(key: string) {
  return requestJson(`/api/transfers/${encodeURIComponent(key)}`, transferDto);
}
