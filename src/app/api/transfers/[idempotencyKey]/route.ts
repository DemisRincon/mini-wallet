import { parseIdempotencyKey } from "@/domain/shared/ids";
import type { TransferDto } from "@/features/transfers/contracts";
import { getServices } from "@/server/container";
import { handle, withSession } from "@/server/http/handler";
import { problem } from "@/server/http/problem";
import { toTransferDto } from "@/server/http/serialize";

/**
 * How a transfer ended, by its idempotency key. After a timeout the client asks here
 * before offering a retry (ADR-012): 200 means it went through, 404 that it did not.
 */
export const GET = handle<{ idempotencyKey: string }>(
  withSession(async ({ params, userId, requestId }) => {
    const key = parseIdempotencyKey((await params).idempotencyKey);
    if (!key.ok) {
      return problem("VALIDATION_ERROR", {
        requestId,
        errors: [
          { path: "idempotencyKey", code: key.error, message: "La clave debe ser un UUID v4." },
        ],
      });
    }

    const record = await getServices().transfers.status(userId, key.value);
    if (!record) return problem("NOT_FOUND", { requestId });
    return Response.json(toTransferDto(record) satisfies TransferDto);
  }),
);
