"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/text-field";
import { login } from "../actions";
import { identifierError, initialLoginState } from "../schemas";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" fullWidth loading={pending}>
      {pending ? "Entrando…" : "Entrar"}
    </Button>
  );
}

/**
 * Validates with the same schema as the server: on blur (once something was typed)
 * and on submit. The server answer comes back through `useActionState`; without
 * JavaScript the form still posts to the Server Action.
 */
export function LoginForm({ returnTo }: { returnTo: string | null }) {
  const [state, action] = useActionState(login, initialLoginState);
  const [clientError, setClientError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  const serverFieldError = state.status === "error" ? state.fieldErrors?.identifier : undefined;
  const fieldError = clientError ?? serverFieldError;
  const formError = state.status === "error" ? state.formError : undefined;

  // After a failed attempt, put the person back where they can fix it.
  useEffect(() => {
    if (state.status === "error") inputRef.current?.focus();
  }, [state]);

  return (
    <form
      action={action}
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        const error = identifierError(inputRef.current?.value ?? "");
        if (error) {
          event.preventDefault();
          setClientError(error);
          inputRef.current?.focus();
        }
      }}
    >
      {formError ? (
        <Alert tone="danger" title={formError.title}>
          {formError.description}
        </Alert>
      ) : null}

      <TextField
        ref={inputRef}
        // React resets the form after an action; remounting per answer keeps what was typed.
        key={state.attempt}
        name="identifier"
        label="Correo o celular"
        hint="Ejemplo: nombre@correo.com o 55 1234 5678"
        defaultValue={state.values.identifier}
        error={fieldError}
        type="text"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        required
        onBlur={(event) => {
          if (event.target.value.trim()) setClientError(identifierError(event.target.value));
        }}
        onChange={() => {
          if (clientError) setClientError(undefined);
        }}
      />

      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <SubmitButton />
    </form>
  );
}
