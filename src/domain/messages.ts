import type { IdentifierError } from "./identity/identifier.types";
import { formatMXN } from "./money/money";
import type { AmountError } from "./money/money.types";
import type { TransferFailure } from "./transfer/errors";
import type { TransferRuleViolation } from "./transfer/transfer.types";
import { TRANSFER_LIMIT } from "./transfer/rules";
import type { TransactionStatus } from "./transaction.types";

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

export const transferViolationMessages: Record<TransferRuleViolation, string> = {
  RECIPIENT_REQUIRED: "Elige a quién le vas a enviar dinero.",
  SELF_TRANSFER: "No puedes enviarte dinero a ti mismo.",
  AMOUNT_NOT_POSITIVE: "El monto debe ser mayor a $0.00.",
  AMOUNT_ABOVE_LIMIT: `El monto máximo por envío es de ${formatMXN(TRANSFER_LIMIT)}.`,
  INSUFFICIENT_BALANCE: "No tienes saldo suficiente para este envío.",
};

export const amountErrorMessages: Record<AmountError, string> = {
  AMOUNT_REQUIRED: "Ingresa el monto que quieres enviar.",
  AMOUNT_INVALID_FORMAT: "Escribe el monto con números, por ejemplo 1,250.50.",
  AMOUNT_TOO_PRECISE: "El monto puede tener máximo dos decimales.",
  AMOUNT_TOO_LARGE: "El monto es demasiado grande.",
};

export const transferFailureMessages: Record<TransferFailure, string> = {
  NETWORK_ERROR: "No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.",
  INSUFFICIENT_FUNDS: "Tu saldo cambió y ya no alcanza para este envío. Ajusta el monto.",
  TIMEOUT: "La operación está tardando más de lo normal. Verifica su estado antes de reintentar.",
  UNKNOWN:
    "Algo salió mal de nuestro lado. Si el problema continúa, contáctanos con tu código de soporte.",
};

export const transactionStatusLabels: Record<TransactionStatus, string> = {
  completed: "Completada",
  pending: "Pendiente",
  failed: "Fallida",
};
