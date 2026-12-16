import { identifierErrorMessages } from "@/domain/messages";
import type { IdentifierError } from "@/domain/identity/identifier.types";
import type { ApiFailure } from "@/shared/api/client.types";
import type { ContactSaveProblem } from "./contacts.types";

/** The login's messages speak to the person ("tu correo"); here it is someone else's. */
export const contactIdentifierMessages: Record<IdentifierError, string> = {
  ...identifierErrorMessages,
  IDENTIFIER_REQUIRED: "Ingresa el correo o el celular de la persona.",
};

const TRY_AGAIN = "Revisa tu conexión e inténtalo de nuevo.";

/** Turns a failed save into what the form shows, and where (ADR-013). */
export function contactSaveProblem(failure: ApiFailure): ContactSaveProblem {
  switch (failure.code) {
    case "RECIPIENT_NOT_FOUND":
    case "SELF_CONTACT":
    case "CONTACT_EXISTS":
      return { kind: "field", field: "identifier", message: `${failure.title}.` };
    case "VALIDATION_ERROR": {
      const first = failure.errors?.[0];
      return {
        kind: "field",
        field: first?.path === "name" ? "name" : "identifier",
        message: first?.message ?? failure.title,
      };
    }
    case "UNAUTHORIZED":
      return { kind: "session-ended" };
    case "RATE_LIMITED":
      return {
        kind: "form",
        title: "Demasiados intentos",
        description: "Espera un minuto antes de agregar otro contacto.",
      };
    // Listed one by one so a new code forces a decision here (exhaustive switch).
    case "NETWORK_ERROR":
    case "TIMEOUT":
    case "SERVICE_UNAVAILABLE":
    case "UNEXPECTED":
    case "UNKNOWN":
    case "FORBIDDEN_ORIGIN":
    case "NOT_FOUND":
    case "INVALID_CURSOR":
    case "BUSINESS_RULE":
    case "IDEMPOTENCY_KEY_REUSED":
    case "INSUFFICIENT_FUNDS":
      return { kind: "form", title: "No pudimos guardar el contacto", description: TRY_AGAIN };
  }
}
