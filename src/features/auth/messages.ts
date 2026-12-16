import type { LoginError } from "@/server/services/auth.types";

/** Sign-in failures as the person reads them (es-MX). */
export const loginErrorMessages: Record<
  LoginError | "UNEXPECTED",
  { title: string; description: string }
> = {
  // Does not say whether the account exists, so the form cannot be used to find
  // out who has one (ADR-022, G3).
  ACCOUNT_NOT_FOUND: {
    title: "No pudimos iniciar sesión con esos datos",
    description: "Revisa el correo o celular e inténtalo de nuevo.",
  },
  SERVICE_UNAVAILABLE: {
    title: "No pudimos iniciar sesión",
    description: "El servicio no responde en este momento. Intenta de nuevo en unos segundos.",
  },
  UNEXPECTED: {
    title: "Algo salió mal",
    description: "No pudimos iniciar sesión. Intenta de nuevo.",
  },
};

/** Too many attempts (ADR-022, G2). Says how long to wait, never which limit was hit. */
export function tooManyAttemptsMessage(wait: string): { title: string; description: string } {
  return {
    title: "Demasiados intentos",
    description: `Por seguridad, espera ${wait} antes de intentarlo de nuevo.`,
  };
}
