"use client";

import { createContext } from "react";
import type { TransferDraftStore } from "./transfer-draft-store";

/** Carries the store created by TransferDraftProvider; `null` outside of it. */
export const TransferDraftContext = createContext<{
  store: TransferDraftStore;
  hydrated: boolean;
} | null>(null);
