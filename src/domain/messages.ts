import type { IdentifierError } from "./identity/identifier";

/**
 * User-facing copy, in Spanish (es-MX, ADR-001), keyed by error code. The domain
 * returns codes; this is the single place that turns them into words, so the copy
 * can be reviewed in one file and tests can assert the exact text.
 */
export const identifierErrorMessages: Record<IdentifierError, string> = {
  IDENTIFIER_REQUIRED: "Ingresa tu correo o tu número de celular.",
  INVALID_EMAIL: "Escribe un correo válido, por ejemplo nombre@correo.com.",
  INVALID_PHONE: "Escribe un celular de 10 dígitos, por ejemplo 55 1234 5678.",
};
