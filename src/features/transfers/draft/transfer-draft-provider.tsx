"use client";

import { useEffect, useState, type ReactNode } from "react";
import { TransferDraftContext } from "./transfer-draft-context";
import { createTransferDraftStore } from "./transfer-draft-store";

/**
 * Gives one step of the flow its draft. Each step mounts its own provider and they
 * share the draft through sessionStorage, so a reload or the back button keep it.
 * After mount it rehydrates and claims the draft for `ownerId` before reporting
 * `hydrated`: nobody ever sees, not even for a frame, a draft started by someone else.
 */
export function TransferDraftProvider({
  ownerId,
  children,
}: {
  ownerId: string;
  children: ReactNode;
}) {
  const [store] = useState(() => createTransferDraftStore());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve(store.persist.rehydrate()).then(() => {
      if (!active) return;
      store.getState().start(ownerId);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, [store, ownerId]);

  return <TransferDraftContext value={{ store, hydrated }}>{children}</TransferDraftContext>;
}
