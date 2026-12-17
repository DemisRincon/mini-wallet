import type { Metadata } from "next";
import { Suspense } from "react";
import { FreshDocument } from "@/features/auth/components/fresh-document";
import { DemoAccounts } from "@/features/auth/components/demo-accounts";
import { KnownIssueBanner } from "@/features/known-issues/components/known-issue-banner";
import { LoginFormSection } from "@/features/auth/components/login-form-section";
import { LoginFormSkeleton } from "@/features/auth/components/login-form-skeleton";
import { PageHeading } from "@/shared/ui/page-heading";

export const metadata: Metadata = { title: "Inicia sesión" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="app-container flex min-h-dvh flex-col justify-center gap-8 py-10">
      <FreshDocument />
      <KnownIssueBanner />
      <header className="flex flex-col gap-2">
        <p className="text-caption font-medium text-brand-text">Mini Wallet</p>
        <PageHeading className="text-display">Inicia sesión</PageHeading>
        <p className="text-body text-text-muted">
          Entra con el correo o celular de tu cuenta y tu contraseña.
        </p>
      </header>

      <Suspense fallback={<LoginFormSkeleton />}>
        <LoginFormSection searchParams={searchParams} />
      </Suspense>

      <DemoAccounts />
    </main>
  );
}
