import { env } from "@/server/env";
import { Alert } from "@/shared/ui/alert";
import { KNOWN_ISSUES_URL, vercelMemoryIssue } from "../messages";

/**
 * Server Component. Only on Vercel (ADR-036): there the mock data lives in each
 * instance's memory, so screens can disagree after a transfer (ADR-024). Locally it
 * renders nothing. `status`, not `alert`: it is there from the start of every page.
 */
export function KnownIssueBanner() {
  if (!env.VERCEL) return null;
  return (
    <Alert tone="warning" role="status" title={vercelMemoryIssue.title}>
      <p>{vercelMemoryIssue.description}</p>
      <a
        href={KNOWN_ISSUES_URL}
        className="font-medium underline underline-offset-2"
        target="_blank"
        rel="noreferrer"
      >
        Ver todos los errores conocidos
      </a>
    </Alert>
  );
}
