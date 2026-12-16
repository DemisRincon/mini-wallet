import type { LoginError } from "@/server/services/auth.types";

/** Sign-in failures as the person reads them (es-MX). */
export const loginErrorMessages: Record<
  LoginError | "UNEXPECTED",
  { title: string; description: string }
> = {
  ACCOUNT_NOT_FOUND: {
    title: "No encontramos tu cuenta",
    description: "Revisa que el correo o celular sea el de tu cuenta de Mini Wallet.",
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
