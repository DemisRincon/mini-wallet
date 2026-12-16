import type { ContactDto } from "./contracts";

/** Lowercase, without accents: "Sofía" matches "sofia". */
export function normalizeSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/**
 * Contacts whose name or identifier contains the query (digits only for phones, so
 * "55 3456" finds "5534567890"). The selected one always stays visible, so a search
 * never hides what is about to be sent.
 */
export function filterContacts(
  contacts: readonly ContactDto[],
  query: string,
  selectedId: string | null,
): ContactDto[] {
  const q = normalizeSearch(query);
  if (!q) return [...contacts];
  const digits = q.replace(/\D/g, "");
  return contacts.filter(
    (c) =>
      c.id === selectedId ||
      normalizeSearch(c.name).includes(q) ||
      (c.identifier.kind === "email"
        ? c.identifier.value.includes(q)
        : digits.length > 0 && c.identifier.value.includes(digits)),
  );
}
