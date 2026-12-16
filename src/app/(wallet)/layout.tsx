import { Suspense, type ReactNode } from "react";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { AppHeader } from "@/features/wallet/components/app-header";
import { HeaderUser } from "@/features/wallet/components/header-user";
import { getCurrentUser } from "@/server/dal";
import { Skeleton } from "@/shared/ui/skeleton";

async function SignedInUser() {
  const user = await getCurrentUser();
  return <HeaderUser name={user.name} />;
}

/** App shell of the signed-in area: header + one mobile-first column. */
export default function WalletLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only z-overlay rounded-md bg-surface px-3 py-2 text-caption font-medium focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      <AppHeader
        user={
          <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
            <SignedInUser />
          </Suspense>
        }
        actions={<LogoutButton />}
      />
      <main id="contenido" className="app-container flex w-full flex-1 flex-col gap-6 py-6">
        {children}
      </main>
    </div>
  );
}
