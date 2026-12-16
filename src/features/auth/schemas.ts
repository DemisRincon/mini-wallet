import { z } from "zod";
import { identifierSchema } from "@/domain/identity/identifier";

/** The same schema validates in the browser (blur, submit) and in the Server Action. */
export const loginSchema = z.object({ identifier: identifierSchema });

export type LoginState =
  | { status: "idle"; attempt: 0; values: { identifier: string } }
  | {
      status: "error";
      /** Increases with every answer, so the form can tell answers apart. */
      attempt: number;
      /** What was typed, so the field keeps it after React resets the form. */
      values: { identifier: string };
      fieldErrors?: { identifier?: string };
      formError?: { title: string; description: string };
    };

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
