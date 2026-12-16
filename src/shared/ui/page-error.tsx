"use client";

import { supportCode } from "@/shared/lib/support-code";
import { Button } from "./button";
import { ButtonLink } from "./button-link";
import { StatusPage } from "./status-page";

/**
 * What `error.tsx` and `global-error.tsx` show. Never the error's message: in
 * production Next replaces server errors with a generic one, and a client error could
 * carry details. The `digest` matches the server log, so it becomes a support code.
 */
export function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;
  return (
    <StatusPage
      tone="danger"
      title="Algo salió mal"
      description={
        <>
          <p>No pudimos mostrar esta página. Tu dinero y tus datos no cambiaron.</p>
          {digest ? (
            <p className="mt-2">
              Si sigue pasando, comparte este código con soporte:{" "}
              <span className="font-mono font-medium text-text">{supportCode(digest)}</span>
            </p>
          ) : null}
        </>
      }
      actions={
        <>
          <Button size="lg" fullWidth onClick={retry}>
            Reintentar
          </Button>
          <ButtonLink href="/home" variant="secondary" size="lg" fullWidth>
            Ir al inicio
          </ButtonLink>
        </>
      }
    />
  );
}
