"use client";

import { useOnlineStatus } from "@/shared/hooks/use-online-status";
import { Alert } from "./alert";

/** Shown only while the browser is offline, so the person knows why a send would fail. */
export function OfflineNotice({ children }: { children: string }) {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <Alert tone="warning" title="Estás sin conexión">
      {children}
    </Alert>
  );
}
