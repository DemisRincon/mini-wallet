/** The shape of an identifier in contracts and in the domain. */
type IdentifierLike = { kind: "email" | "phone"; value: string };

const DOTS = "••••";

/**
 * Shows enough to tell contacts apart, not enough to read them over a shoulder
 * (ADR-022, G6): "55 •••• 5678" and "lu•••@wallet.test".
 */
export function maskIdentifier({ kind, value }: IdentifierLike): string {
  if (kind === "phone") return `${value.slice(0, 2)} ${DOTS} ${value.slice(-4)}`;
  const at = value.indexOf("@");
  const local = value.slice(0, at);
  return `${local.slice(0, Math.min(2, Math.max(local.length - 1, 1)))}•••${value.slice(at)}`;
}

/** "5534567890" → "55 3456 7890", for a field the person is typing into or confirming. */
export function formatIdentifier({ kind, value }: IdentifierLike): string {
  return kind === "phone" ? `${value.slice(0, 2)} ${value.slice(2, 6)} ${value.slice(6)}` : value;
}
