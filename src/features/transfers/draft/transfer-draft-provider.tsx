"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createTransferDraftStore } from "./transfer-draft-store";
import { TransferDraftContext } from "./transfer-draft-context";

/**
 * Wraps the transfer flow (its layout), so every step shares one draft and it lives
 * as long as the flow does. Rehydrates from sessionStorage after mount.
 */
export function TransferDraftProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createTransferDraftStore());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve(store.persist.rehydrate()).then(() => {
      if (active) setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, [store]);

  return <TransferDraftContext value={{ store, hydrated }}>{children}</TransferDraftContext>;
}
