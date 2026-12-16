"use client";

import { use } from "react";
import { useStore } from "zustand";
import { TransferDraftContext } from "./transfer-draft-context";
import type { TransferDraftState } from "./transfer-draft.types";

function useDraftContext() {
  const context = use(TransferDraftContext);
  if (!context) throw new Error("useTransferDraft must be used inside TransferDraftProvider");
  return context;
}

/** Subscribes to a slice of the draft: the component re-renders only when it changes. */
export function useTransferDraft<T>(selector: (state: TransferDraftState) => T): T {
  return useStore(useDraftContext().store, selector);
}

/** False until the saved draft was read; guards must wait for it before redirecting. */
export function useTransferDraftHydrated(): boolean {
  return useDraftContext().hydrated;
}
