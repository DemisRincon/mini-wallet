import type { z } from "zod";
import { err, ok } from "@/domain/shared/result";
import type { Result } from "@/domain/shared/result.types";
import type { ApiFailure, RequestOptions } from "./client.types";
import { problemSchema } from "./problem";
import { touchSession } from "./session-activity";

export const DEFAULT_TIMEOUT_MS = 10_000;

/** Failures that never reached the server's problem mapping (ADR-013). */
const CLIENT_FAILURES = {
  NETWORK_ERROR: { title: "Se perdió la conexión", retryable: true },
  TIMEOUT: { title: "La operación tardó demasiado", retryable: false },
  UNEXPECTED: { title: "Algo salió mal", retryable: false },
} as const;

function clientFailure(code: keyof typeof CLIENT_FAILURES, status: number | null): ApiFailure {
  return { code, status, ...CLIENT_FAILURES[code] };
}

/**
 * Typed `fetch` for the BFF (ADR-007) that never throws: every outcome is a
 * `Result` (ADR-010), so a component cannot forget the error path.
 *
 * - The response is validated with `schema` (ADR-008): a contract drift is
 *   UNEXPECTED, not a crash further down.
 * - `application/problem+json` keeps the server's code and title.
 * - No response at all is NETWORK_ERROR; no answer in time is TIMEOUT.
 */
export async function requestJson<S extends z.ZodType>(
  url: string,
  schema: S,
  { method = "GET", body, headers, timeoutMs = DEFAULT_TIMEOUT_MS }: RequestOptions = {},
): Promise<Result<z.infer<S>, ApiFailure>> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        accept: "application/json",
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return err(clientFailure(timedOut ? "TIMEOUT" : "NETWORK_ERROR", null));
  }

  // Any answer but 401 renewed the session's idle expiry on the server.
  if (response.status !== 401) touchSession();
  const json: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const problem = problemSchema.safeParse(json);
    if (!problem.success) return err(clientFailure("UNEXPECTED", response.status));
    const retryAfter = Number(response.headers.get("retry-after"));
    return err({
      code: problem.data.code,
      title: problem.data.title,
      status: problem.data.status,
      retryable: problem.data.retryable,
      errors: problem.data.errors,
      requestId: problem.data.requestId,
      ...(retryAfter > 0 ? { retryAfterSeconds: retryAfter } : {}),
    });
  }

  const parsed = schema.safeParse(json);
  return parsed.success ? ok(parsed.data) : err(clientFailure("UNEXPECTED", response.status));
}
