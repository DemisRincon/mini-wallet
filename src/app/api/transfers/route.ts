import { toCents } from "@/domain/money/money";
import { transferViolationMessages } from "@/domain/messages";
import { parseContactId, parseIdempotencyKey } from "@/domain/shared/ids";
import {
  createTransferBodySchema,
  IDEMPOTENCY_HEADER,
  REPLAYED_HEADER,
  SCENARIO_HEADER,
  type TransferDto,
} from "@/features/transfers/contracts";
import { audit } from "@/server/audit/audit";
import { getServices } from "@/server/container";
import { env } from "@/server/env";
import {
  handle,
  readJson,
  sameOrigin,
  validationProblem,
  withSession,
  withUserRateLimit,
} from "@/server/http/handler";
import { problem } from "@/server/http/problem";
import { toTransferDto } from "@/server/http/serialize";
import { createLatency } from "@/server/mock/latency";
import { isScenario, weightedPicker } from "@/server/mock/scenarios";
import type { ScenarioPicker } from "@/server/mock/scenarios.types";
import type { ProblemCode } from "@/shared/api/problem";

/** The timeout scenario answers this many times later than a normal response. */
const TIMEOUT_FACTOR = 4;

/**
 * Sends money to a saved contact. Requires `Idempotency-Key` (ADR-012): repeating a
 * request with the same key returns the first outcome and never charges twice.
 */
export const POST = handle(
  sameOrigin(
    withSession(
      withUserRateLimit("transfersPerUser", async ({ request, userId, requestId }) => {
        const key = parseIdempotencyKey(request.headers.get(IDEMPOTENCY_HEADER) ?? "");
        if (!key.ok) {
          return problem("VALIDATION_ERROR", {
            requestId,
            detail: `Falta el header ${IDEMPOTENCY_HEADER} o no es un UUID v4.`,
            errors: [
              {
                path: IDEMPOTENCY_HEADER,
                code: key.error,
                message: "Se requiere una clave de idempotencia válida.",
              },
            ],
          });
        }

        const body = createTransferBodySchema.safeParse(await readJson(request));
        if (!body.success) return validationProblem(body.error, requestId);
        const contactId = parseContactId(body.data.contactId);
        const amount = toCents(body.data.amount);
        if (!contactId.ok || !amount.ok) return problem("RECIPIENT_NOT_FOUND", { requestId });

        // ADR-014, ADR-035: drawn by default; the reviewer may pick one from the closed
        // list. It only decides how the caller's own transfer ends.
        const forced = request.headers.get(SCENARIO_HEADER);
        let pickScenario: ScenarioPicker = weightedPicker(Math.random);
        if (forced !== null) {
          if (!isScenario(forced)) {
            return problem("VALIDATION_ERROR", {
              requestId,
              errors: [
                {
                  path: SCENARIO_HEADER,
                  code: "UNKNOWN_SCENARIO",
                  // Fixed text: the header is never echoed back.
                  message: "Escenario desconocido.",
                },
              ],
            });
          }
          pickScenario = () => forced;
        }

        const sent = await getServices({ pickScenario }).transfers.send({
          senderId: userId,
          contactId: contactId.value,
          amount: amount.value,
          key: key.value,
        });

        if (!sent.ok) {
          const error = sent.error;
          const failed = (code: ProblemCode) =>
            audit({ type: "transfer.failed", userId, amount: amount.value, code }, requestId);
          switch (error.kind) {
            case "RECIPIENT_NOT_FOUND":
              failed("RECIPIENT_NOT_FOUND");
              return problem("RECIPIENT_NOT_FOUND", { requestId });
            case "KEY_REUSED":
              failed("IDEMPOTENCY_KEY_REUSED");
              return problem("IDEMPOTENCY_KEY_REUSED", { requestId });
            case "RULES":
              failed("BUSINESS_RULE");
              return problem("BUSINESS_RULE", {
                requestId,
                errors: error.violations.map((code) => ({
                  code,
                  message: transferViolationMessages[code],
                })),
              });
            case "FAILURE":
              failed(error.failure);
              return problem(error.failure, { requestId });
          }
        }

        audit(
          {
            type: "transfer.completed",
            userId,
            transferId: sent.value.record.transactionId,
            amount: amount.value,
            replayed: sent.value.replayed,
            late: sent.value.slow,
          },
          requestId,
        );
        if (sent.value.slow) {
          // The money moved, but the answer arrives late: the client must check the status.
          await createLatency(env.MOCK_LATENCY_MS * TIMEOUT_FACTOR)();
          return problem("TIMEOUT", { requestId });
        }

        return Response.json(toTransferDto(sent.value.record) satisfies TransferDto, {
          status: sent.value.replayed ? 200 : 201,
          headers: sent.value.replayed ? { [REPLAYED_HEADER]: "true" } : {},
        });
      }),
    ),
  ),
);
