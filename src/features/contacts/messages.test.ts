import { describe, expect, it } from "@jest/globals";
import type { ApiFailure } from "@/shared/api/client.types";
import { contactIdentifierMessages, contactSaveProblem } from "./messages";

const failure = (overrides: Partial<ApiFailure>): ApiFailure => ({
  code: "UNEXPECTED",
  title: "Algo salió mal",
  status: 500,
  retryable: false,
  ...overrides,
});

describe("contactSaveProblem", () => {
  it.each(["RECIPIENT_NOT_FOUND", "SELF_CONTACT", "CONTACT_EXISTS"] as const)(
    "%s points at the identifier with the server's title",
    (code) => {
      expect(
        contactSaveProblem(failure({ code, title: "Ese contacto ya está en tu lista" })),
      ).toEqual({
        kind: "field",
        field: "identifier",
        message: "Ese contacto ya está en tu lista.",
      });
    },
  );

  it("routes validation errors to their field", () => {
    expect(
      contactSaveProblem(
        failure({
          code: "VALIDATION_ERROR",
          errors: [{ path: "name", code: "too_big", message: "Usa como máximo 60 caracteres." }],
        }),
      ),
    ).toEqual({ kind: "field", field: "name", message: "Usa como máximo 60 caracteres." });
    expect(contactSaveProblem(failure({ code: "VALIDATION_ERROR", title: "Revisa" }))).toEqual({
      kind: "field",
      field: "identifier",
      message: "Revisa",
    });
  });

  it("sends an expired session back to login", () => {
    expect(contactSaveProblem(failure({ code: "UNAUTHORIZED" }))).toEqual({
      kind: "session-ended",
    });
  });

  it("asks to wait when rate limited, and to retry otherwise", () => {
    expect(contactSaveProblem(failure({ code: "RATE_LIMITED" }))).toMatchObject({
      kind: "form",
      title: "Demasiados intentos",
    });
    expect(contactSaveProblem(failure({ code: "NETWORK_ERROR" }))).toMatchObject({
      kind: "form",
      title: "No pudimos guardar el contacto",
    });
  });

  it("speaks about the other person, not about you", () => {
    expect(contactIdentifierMessages.IDENTIFIER_REQUIRED).toBe(
      "Ingresa el correo o el celular de la persona.",
    );
  });
});
