"use client";

import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { parseIdentifier } from "@/domain/identity/identifier";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/text-field";
import { saveContact } from "../api";
import type { ContactDto } from "../contracts";
import { CONTACT_NAME_MAX } from "../contracts";
import type { ContactSaveProblem } from "../contacts.types";
import { contactIdentifierMessages, contactSaveProblem } from "../messages";

/**
 * Adds someone new. Transfers only go to saved contacts (ADR-020, S8), so saving is
 * part of choosing them: on success the contact is added to the list and selected.
 * A form of its own, outside the transfer form, so Enter here never submits a transfer.
 */
export function NewContactForm({ onSaved }: { onSaved: (contact: ContactDto) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<ContactSaveProblem>();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const identifierRef = useRef<HTMLInputElement>(null);
  const panelId = useId();

  // Opening the panel moves focus to its first field; closing returns it to the toggle.
  useEffect(() => {
    if (open) identifierRef.current?.focus();
  }, [open]);

  const fieldError = (field: "identifier" | "name") =>
    problem?.kind === "field" && problem.field === field ? problem.message : undefined;

  function close() {
    setOpen(false);
    setProblem(undefined);
    toggleRef.current?.focus();
  }

  async function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const identifier = String(data.get("identifier") ?? "");
    const name = String(data.get("name") ?? "").trim();

    const parsed = parseIdentifier(identifier);
    if (!parsed.ok) {
      setProblem({
        kind: "field",
        field: "identifier",
        message: contactIdentifierMessages[parsed.error],
      });
      identifierRef.current?.focus();
      return;
    }

    setSaving(true);
    const result = await saveContact({ identifier, ...(name ? { name } : {}) });
    setSaving(false);

    if (result.ok) {
      onSaved(result.value);
      toast.success(`Guardamos a ${result.value.name} en tus contactos`);
      close();
      return;
    }
    const next = contactSaveProblem(result.error);
    if (next.kind === "session-ended") {
      router.replace("/login?reason=expired");
      return;
    }
    setProblem(next);
    if (next.kind === "field" && next.field === "identifier") identifierRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        ref={toggleRef}
        type="button"
        variant="secondary"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <UserPlus aria-hidden className="size-5" />
        Agregar a alguien nuevo
      </Button>
      {open ? (
        <form
          id={panelId}
          noValidate
          aria-label="Agregar a alguien nuevo"
          className="flex flex-col gap-4 rounded-md border border-border bg-surface p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(event.currentTarget);
          }}
        >
          {problem?.kind === "form" ? (
            <Alert tone="danger" title={problem.title}>
              {problem.description}
            </Alert>
          ) : null}
          <TextField
            ref={identifierRef}
            name="identifier"
            label="Correo o celular"
            hint="Debe tener una cuenta en Mini Wallet."
            error={fieldError("identifier")}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            onChange={() => {
              if (problem) setProblem(undefined);
            }}
          />
          <TextField
            name="name"
            label="Nombre (opcional)"
            hint="Si lo dejas vacío, usamos el nombre de su cuenta."
            error={fieldError("name")}
            maxLength={CONTACT_NAME_MAX}
            autoComplete="off"
            // Someone else's name: no suggestions, and nothing sent to a cloud spellchecker.
            spellCheck={false}
          />
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button type="submit" loading={saving}>
              Guardar y elegir
            </Button>
            <Button type="button" variant="ghost" onClick={close}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
