import { createJSONStorage, persist } from "zustand/middleware";
import { createStore } from "zustand/vanilla";
import type { TransferDraftData, TransferDraftState } from "./transfer-draft.types";

export const DRAFT_STORAGE_KEY = "mini-wallet:transfer-draft";

/**
 * Deletes a saved draft from this tab. Called when no one is signed in (the login
 * page), so a contact and an amount do not outlive the session (G11 review).
 */
export function forgetTransferDraft(storage: Storage = sessionStorage): void {
  storage.removeItem(DRAFT_STORAGE_KEY);
}

type Options = {
  /** Initial owner so edits made before rehydration settles are not wiped by `start`. */
  ownerId?: string | null;
  /** UUID v4 generator; injected so tests are deterministic. */
  newKey?: () => string;
  /** Where the draft survives reloads and back/forward; injected in tests. */
  storage?: () => Storage;
};

const empty = (newKey: () => string, ownerId: string | null = null): TransferDraftData => ({
  ownerId,
  amount: "",
  contactId: null,
  idempotencyKey: newKey(),
});

/**
 * One store per provider, not a module singleton (ADR-025): on the server a global
 * store would be shared by every request, and so by different people.
 *
 * `sessionStorage` keeps the draft across the steps, a reload and the back button, and
 * forgets it when the tab closes. `skipHydration` leaves rehydration to the provider,
 * after mount, so the server HTML and the first client render match.
 */
export function createTransferDraftStore({
  ownerId = null,
  newKey = () => crypto.randomUUID(),
  storage = () => sessionStorage,
}: Options = {}) {
  return createStore<TransferDraftState>()(
    persist(
      (set, get) => ({
        ...empty(newKey, ownerId),
        start(ownerId) {
          if (get().ownerId !== ownerId) set({ ...empty(newKey), ownerId });
        },
        setAmount(amount) {
          if (amount !== get().amount) set({ amount, idempotencyKey: newKey() });
        },
        setRecipient(contactId) {
          if (contactId !== get().contactId) set({ contactId, idempotencyKey: newKey() });
        },
        reset() {
          set({ ...empty(newKey), ownerId: get().ownerId });
        },
      }),
      {
        name: DRAFT_STORAGE_KEY,
        version: 1,
        storage: createJSONStorage(storage),
        skipHydration: true,
        // Data only; actions are never serialized.
        partialize: ({ ownerId, amount, contactId, idempotencyKey }) => ({
          ownerId,
          amount,
          contactId,
          idempotencyKey,
        }),
      },
    ),
  );
}

/** Derived from the factory, so it keeps the `persist` API (rehydrate, hasHydrated). */
export type TransferDraftStore = ReturnType<typeof createTransferDraftStore>;
