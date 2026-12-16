"use client";

import { useId, useState, type Ref } from "react";
import { TextField } from "@/shared/ui/text-field";
import type { ContactDto } from "../contracts";
import { filterContacts } from "../search";
import { RecipientOption } from "./recipient-option";

type RecipientPickerProps = {
  contacts: readonly ContactDto[];
  value: string | null;
  onChange: (contactId: string) => void;
  /** Shown above the list and announced with the group. */
  error?: string;
  /** The group, so a form can move focus here when nobody was chosen. */
  ref?: Ref<HTMLFieldSetElement>;
};

/** Saved contacts as a radio group, with search once the list is long enough to need it. */
export function RecipientPicker({ contacts, value, onChange, error, ref }: RecipientPickerProps) {
  const [query, setQuery] = useState("");
  const errorId = useId();
  const visible = filterContacts(contacts, query, value);

  return (
    <fieldset
      ref={ref}
      tabIndex={-1}
      aria-describedby={error ? errorId : undefined}
      className="flex flex-col gap-3 outline-none"
    >
      <legend className="mb-3 text-body font-medium">¿A quién se lo envías?</legend>

      {contacts.length > 3 ? (
        <TextField
          type="search"
          label="Buscar en tus contactos"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
      ) : null}

      {error ? (
        <p id={errorId} className="text-caption text-danger">
          {error}
        </p>
      ) : null}

      {contacts.length === 0 ? (
        <p className="text-caption text-text-muted">
          Aún no tienes contactos guardados. Agrega a alguien para enviarle dinero.
        </p>
      ) : visible.length === 0 ? (
        <p role="status" className="text-caption text-text-muted">
          No encontramos a nadie con «{query.trim()}».
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((contact) => (
            <li key={contact.id}>
              <RecipientOption
                contact={contact}
                name="recipient"
                checked={contact.id === value}
                onSelect={() => onChange(contact.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
