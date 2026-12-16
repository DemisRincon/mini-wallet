"use client";

import type { ContactDto } from "../contracts";
import { maskIdentifier } from "@/shared/lib/identifier-mask";
import { Avatar } from "@/shared/ui/avatar";

type RecipientOptionProps = {
  contact: ContactDto;
  name: string;
  checked: boolean;
  onSelect: () => void;
};

/**
 * A native radio inside its label: arrow keys, Space and screen readers work as in
 * any radio group, and the whole row is the hit target. The identifier is masked
 * (ADR-022, G6) but stays in the accessible name, so two people with the same
 * name can be told apart.
 */
export function RecipientOption({ contact, name, checked, onSelect }: RecipientOptionProps) {
  const masked = maskIdentifier(contact.identifier);
  return (
    <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-border bg-surface p-3 transition-colors has-checked:border-brand has-checked:bg-brand-subtle has-focus-visible:ring-2 has-focus-visible:ring-brand">
      {/* Decorative here: the name is already in the label. */}
      <span aria-hidden="true" className="contents">
        <Avatar name={contact.name} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">{contact.name}</span>
        <span className="text-caption text-text-muted">{masked}</span>
      </span>
      <input
        type="radio"
        name={name}
        value={contact.id}
        checked={checked}
        onChange={onSelect}
        className="size-5 shrink-0 accent-brand focus-visible:outline-none"
      />
    </label>
  );
}
