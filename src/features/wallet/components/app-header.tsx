import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Top bar of every wallet page. Slots keep it presentational: the layout passes the
 * user (it streams in behind Suspense, since it reads the session) and the actions.
 */
export function AppHeader({ user, actions }: { user: ReactNode; actions: ReactNode }) {
  return (
    <header className="sticky top-0 z-header border-b border-border bg-surface">
      <div className="app-container flex h-14 items-center justify-between gap-3">
        <Link href="/home" className="text-body font-semibold text-brand-text">
          Mini Wallet
        </Link>
        <div className="flex items-center gap-1">
          {user}
          {actions}
        </div>
      </div>
    </header>
  );
}
