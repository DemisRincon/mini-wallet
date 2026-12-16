import { Suspense, type ReactNode } from "react";
import { SignedInMarker } from "@/features/auth/components/signed-in-marker";
import { LogoutButton } from "@/features/auth/components/logout-button";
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
        {children}
      </main>
    </div>
  );
}
