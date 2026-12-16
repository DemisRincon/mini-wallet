import { z } from "zod";
import { identifierSchema } from "@/domain/identity/identifier";
import type { LoginState } from "./auth.types";

/** The same schema validates in the browser (blur, submit) and in the Server Action. */
export const loginSchema = z.object({ identifier: identifierSchema });

export const initialLoginState: LoginState = {
  status: "idle",
  attempt: 0,
  values: { identifier: "" },
};

/** First message for a value, or `undefined` when it is valid. */
export function identifierError(value: string): string | undefined {
  const result = loginSchema.safeParse({ identifier: value });
  return result.success ? undefined : result.error.issues[0]?.message;
}
