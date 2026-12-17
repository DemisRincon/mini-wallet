import { z } from "zod";
import { identifierSchema } from "@/domain/identity/identifier";
import type { LoginState } from "./auth.types";

/** Long enough for any passphrase, short enough that hashing it stays cheap. */
const PASSWORD_MAX = 128;

const passwordSchema = z
  .string()
  .min(1, "Escribe tu contraseña.")
  .max(PASSWORD_MAX, `La contraseña tiene más de ${PASSWORD_MAX} caracteres.`);

/** The same schema validates in the browser (blur, submit) and in the Server Action. */
export const loginSchema = z.object({ identifier: identifierSchema, password: passwordSchema });

export const initialLoginState: LoginState = {
  status: "idle",
  attempt: 0,
  values: { identifier: "" },
};

/** First message for a value, or `undefined` when it is valid. */
export function identifierError(value: string): string | undefined {
  const result = identifierSchema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

export function passwordError(value: string): string | undefined {
  const result = passwordSchema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}
