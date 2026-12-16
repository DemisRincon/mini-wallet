import "server-only";
import type { Problem, ProblemCode } from "@/shared/api/problem";

/** HTTP mapping of every code (ADR-013). The only place where error responses are built. */
const PROBLEMS: Record<ProblemCode, { status: number; title: string; retryable: boolean }> = {
  VALIDATION_ERROR: { status: 400, title: "Revisa los datos enviados", retryable: false },
  INVALID_CURSOR: { status: 400, title: "La página solicitada no es válida", retryable: false },
  UNAUTHORIZED: { status: 401, title: "Inicia sesión para continuar", retryable: false },
  FORBIDDEN_ORIGIN: { status: 403, title: "Origen de la solicitud no permitido", retryable: false },
  // Retryable, but only after the Retry-After header (ADR-022, G2).
  RATE_LIMITED: { status: 429, title: "Demasiadas solicitudes", retryable: true },
  NOT_FOUND: { status: 404, title: "No encontramos lo que buscas", retryable: false },
  RECIPIENT_NOT_FOUND: {
    status: 422,
    title: "No hay una cuenta con ese correo o celular",
    retryable: false,
  },
  SELF_CONTACT: { status: 422, title: "No puedes agregarte como contacto", retryable: false },
  CONTACT_EXISTS: { status: 409, title: "Ese contacto ya está en tu lista", retryable: false },
  BUSINESS_RULE: { status: 422, title: "La transferencia no cumple las reglas", retryable: false },
  IDEMPOTENCY_KEY_REUSED: {
    status: 409,
    title: "Esa clave ya se usó para otra transferencia",
    retryable: false,
  },
  INSUFFICIENT_FUNDS: { status: 422, title: "Saldo insuficiente", retryable: false },
  NETWORK_ERROR: { status: 503, title: "Se perdió la conexión", retryable: true },
  // Not retryable as is: the transfer may have gone through; check its status first (ADR-012).
  TIMEOUT: { status: 504, title: "La operación tardó demasiado", retryable: false },
  UNKNOWN: { status: 500, title: "No pudimos completar la transferencia", retryable: false },
  SERVICE_UNAVAILABLE: { status: 503, title: "El servicio no está disponible", retryable: true },
  UNEXPECTED: { status: 500, title: "Algo salió mal", retryable: false },
};

export function problem(
  code: ProblemCode,
  options: {
    requestId: string;
    detail?: string;
    errors?: Problem["errors"];
    /** Seconds; sent as the Retry-After header (RFC 9110). */
    retryAfterSeconds?: number;
  },
): Response {
  const { status, title, retryable } = PROBLEMS[code];
  const body: Problem = {
    type: `urn:mini-wallet:problem:${code.toLowerCase().replaceAll("_", "-")}`,
    title,
    status,
    code,
    retryable,
    requestId: options.requestId,
    ...(options.detail ? { detail: options.detail } : {}),
    ...(options.errors ? { errors: options.errors } : {}),
  };
  const headers: Record<string, string> = { "content-type": "application/problem+json" };
  if (options.retryAfterSeconds !== undefined) {
    headers["retry-after"] = String(Math.max(1, Math.ceil(options.retryAfterSeconds)));
  }
  return Response.json(body, { status, headers });
}
