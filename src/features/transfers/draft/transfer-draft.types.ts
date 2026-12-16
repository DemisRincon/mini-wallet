/**
 * The transfer being prepared, as the browser keeps it between steps. Only what is
 * needed to rebuild the form: the raw amount, the contact's opaque id and the
 * idempotency key. Names, identifiers and balances are always read from the server.
 */
export type TransferDraftData = {
  /** The signed-in person who started the draft; another person never sees it. */
  ownerId: string | null;
  /** Raw amount as typed, without grouping, e.g. "1234.5". */
  amount: string;
  contactId: string | null;
  /** One per transfer intent (ADR-012): changes when the amount or recipient changes. */
  idempotencyKey: string;
};

export type TransferDraftActions = {
  /** Claims the draft for `ownerId`, starting a fresh one if it belonged to someone else. */
  start(ownerId: string): void;
  setAmount(amount: string): void;
  setRecipient(contactId: string | null): void;
  /** After a completed transfer or when the person cancels. */
  reset(): void;
};

export type TransferDraftState = TransferDraftData & TransferDraftActions;
