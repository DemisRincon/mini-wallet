"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Alert } from "@/shared/ui/alert";
import { TextField } from "@/shared/ui/text-field";
import { login } from "../actions";
import { identifierError, initialLoginState, passwordError } from "../schemas";
import { LoginSubmitButton } from "./login-submit-button";

type Field = "identifier" | "password";
const validate: Record<Field, (value: string) => string | undefined> = {
  identifier: identifierError,
  password: passwordError,
};

/**
 * Validates with the same schema as the server: on blur (once something was typed)
 * and on submit. The server answer comes back through `useActionState`; without
 * JavaScript the form still posts to the Server Action.
 */
export function LoginForm({ returnTo }: { returnTo: string | null }) {
  const [state, action] = useActionState(login, initialLoginState);
  const [clientErrors, setClientErrors] = useState<Partial<Record<Field, string>>>({});
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const focus = (field: Field) =>
    (field === "identifier" ? identifierRef : passwordRef).current?.focus();

  const serverErrors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const fieldError = (field: Field) => clientErrors[field] ?? serverErrors[field];
  const formError = state.status === "error" ? state.formError : undefined;

  // After a failed attempt, put the person back where they can fix it: the first
  // field with an error, or the password when the pair was wrong.
  useEffect(() => {
    if (state.status !== "error") return;
    focus(state.fieldErrors?.identifier ? "identifier" : "password");
  }, [state]);

  const clearError = (field: Field) => {
    if (clientErrors[field]) setClientErrors((errors) => ({ ...errors, [field]: undefined }));
  };

  return (
    <form
      action={action}
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        const errors = {
          identifier: identifierError(identifierRef.current?.value ?? ""),
          password: passwordError(passwordRef.current?.value ?? ""),
        };
        const first = (["identifier", "password"] as const).find((field) => errors[field]);
        if (first) {
          event.preventDefault();
          setClientErrors(errors);
          focus(first);
        }
      }}
    >
      {formError ? (
        <Alert tone="danger" title={formError.title}>
          {formError.description}
        </Alert>
      ) : null}

      <TextField
        ref={identifierRef}
        // React resets the form after an action; remounting per answer keeps what was typed.
        key={`identifier-${state.attempt}`}
        name="identifier"
        label="Correo o celular"
        hint="Ejemplo: nombre@correo.com o 55 1234 5678"
        defaultValue={state.values.identifier}
        error={fieldError("identifier")}
        type="text"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        required
        onBlur={(event) => {
          if (event.target.value.trim())
            setClientErrors((errors) => ({
              ...errors,
              identifier: validate.identifier(event.target.value),
            }));
        }}
        onChange={() => clearError("identifier")}
      />

      <TextField
        ref={passwordRef}
        // A failed attempt empties the password, as every bank does.
        key={`password-${state.attempt}`}
        name="password"
        label="Contraseña"
        error={fieldError("password")}
        type="password"
        autoComplete="current-password"
        required
        onBlur={(event) => {
          if (event.target.value)
            setClientErrors((errors) => ({
              ...errors,
              password: validate.password(event.target.value),
            }));
        }}
        onChange={() => clearError("password")}
      />

      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <LoginSubmitButton />
    </form>
  );
}
