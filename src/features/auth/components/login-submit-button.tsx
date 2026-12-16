"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/shared/ui/button";

/** Reads the pending state of its parent form, so it must render inside it. */
export function LoginSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" fullWidth loading={pending}>
      {pending ? "Entrando…" : "Entrar"}
    </Button>
  );
}
