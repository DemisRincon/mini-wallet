"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { meResponseSchema } from "@/features/wallet/contracts";
import { requestJson } from "@/shared/api/client";
import {
  lastSessionActivity,
  subscribeSessionActivity,
  touchSession,
} from "@/shared/api/session-activity";
import { Button } from "@/shared/ui/button";
import { logout } from "../actions";
import { goToSessionEnded } from "../signed-in-document";
import { formatCountdown } from "../session-countdown";

/** No clock on the server: the warning never renders there. */
const serverSnapshot = () => 0;

/** The warning appears this long before the idle expiry. */
export const WARN_BEFORE_MS = 2 * 60 * 1000;

type SessionTimeoutWarningProps = {
  /** The server's idle window (ADR-022, G4), passed down so both use the same number. */
  idleMs: number;
  warnBeforeMs?: number;
};

/**
 * Warns before the session ends for inactivity and lets the person stay (WCAG 2.2.1,
 * Timing Adjustable). The browser estimates the expiry from its last contact with
 * the server: navigations and API calls both renew it there. When time is up it
 * goes to the login page, as a new document. The server is still the authority: an
 * estimate that is off only moves the warning, never the real expiry.
 */
export function SessionTimeoutWarning({
  idleMs,
  warnBeforeMs = WARN_BEFORE_MS,
}: SessionTimeoutWarningProps) {
  const pathname = usePathname();
  const last = useSyncExternalStore(subscribeSessionActivity, lastSessionActivity, serverSnapshot);
  // The clock is read only in effects: Cache Components prerenders this layout, and
  // reading the time while rendering would make the static shell depend on it.
  const [now, setNow] = useState<number | null>(null);
  const [renewing, setRenewing] = useState(false);
  const stayRef = useRef<HTMLButtonElement>(null);

  // A navigation went through the proxy, which renewed the session.
  useEffect(() => {
    touchSession();
  }, [pathname]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = now === null ? idleMs : last + idleMs - now;
  const warning = remaining <= warnBeforeMs;
  const ended = remaining <= 0;

  useEffect(() => {
    if (ended) goToSessionEnded();
  }, [ended]);

  useEffect(() => {
    if (warning) stayRef.current?.focus();
  }, [warning]);

  async function stay() {
    setRenewing(true);
    const result = await requestJson("/api/me", meResponseSchema);
    setRenewing(false);
    if (!result.ok && result.error.code === "UNAUTHORIZED") goToSessionEnded();
  }

  if (!warning || ended) return null;

  return (
    <div
      role="alertdialog"
      aria-labelledby="session-warning-title"
      aria-describedby="session-warning-text"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface p-4 shadow-lg"
    >
      <div className="app-container flex flex-col gap-3">
        <h2 id="session-warning-title" className="text-body font-semibold">
          Tu sesión está por terminar
        </h2>
        <p id="session-warning-text" className="text-body text-text-muted">
          Por seguridad, la cerraremos en{" "}
          <span className="font-semibold tabular-nums">{formatCountdown(remaining)}</span> si no hay
          actividad.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button ref={stayRef} fullWidth loading={renewing} onClick={() => void stay()}>
            Seguir en la sesión
          </Button>
          <form action={logout}>
            <Button type="submit" variant="secondary" fullWidth>
              Salir
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
