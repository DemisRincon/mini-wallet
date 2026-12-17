import { Suspense, type ReactNode } from "react";
import { SessionTimeoutWarning } from "@/features/auth/components/session-timeout-warning";
import { SignedInMarker } from "@/features/auth/components/signed-in-marker";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { SESSION_IDLE_MS } from "@/server/auth/session-token";
import { KnownIssueBanner } from "@/features/known-issues/components/known-issue-banner";
import { AppHeader } from "@/features/wallet/components/app-header";
import { SignedInUser } from "@/features/wallet/components/signed-in-user";
import { SkipLink } from "@/shared/ui/skip-link";
import { Skeleton } from "@/shared/ui/skeleton";

const CONTENT_ID = "contenido";

/** App shell of the signed-in area: header + one mobile-first column. */
export default function WalletLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SignedInMarker />
      {/* Its pathname is request data: it streams in, and has nothing to show at first. */}
      <Suspense fallback={null}>
        <SessionTimeoutWarning idleMs={SESSION_IDLE_MS} />
      </Suspense>
      <SkipLink targetId={CONTENT_ID} />
      <AppHeader
        user={
          <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
            <SignedInUser />
          </Suspense>
        }
        actions={<LogoutButton />}
      />
      <main id={CONTENT_ID} className="app-container flex w-full flex-1 flex-col gap-6 py-6">
        <KnownIssueBanner />
        {children}
      </main>
    </div>
  );
}
