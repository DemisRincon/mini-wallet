"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { TransferDraftContext } from "./transfer-draft-context";
import { createTransferDraftStore } from "./transfer-draft-store";

/**
 * Gives one step of the flow its draft. Each step mounts its own provider and they
 * share the draft through sessionStorage, so a reload or the back button keep it.
 * After mount it rehydrates and claims the draft for `ownerId` before reporting
 * `hydrated`: nobody ever sees, not even for a frame, a draft started by someone else.
 *
 * Next keeps a page the person left inside React `<Activity>`. When it is hidden, this
 * provider goes back to "not hydrated", so on return the step waits for the current
 * draft instead of acting on the copy it had (another step may have changed or reset
 * it meanwhile). Effects run again on return, so the draft is read again.
 */
export function TransferDraftProvider({
  ownerId,
  children,
}: {
  ownerId: string;
  children: ReactNode;
}) {
  const [store] = useState(() => createTransferDraftStore({ ownerId }));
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

  // A layout cleanup runs as soon as the page is hidden, before it can be shown again.
  useLayoutEffect(() => () => setHydrated(false), []);

  return <TransferDraftContext value={{ store, hydrated }}>{children}</TransferDraftContext>;
}
