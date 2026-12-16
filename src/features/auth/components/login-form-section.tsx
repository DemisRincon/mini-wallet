import { safeReturnTo } from "../return-to";
import { LoginForm } from "./login-form";
import { SessionEndedNotice } from "./session-ended-notice";

type SearchParams = Promise<{ returnTo?: string | string[]; reason?: string | string[] }>;

/**
 * Server Component that reads `?returnTo=` and `?reason=` (request-time data, so it renders behind
 * Suspense with Cache Components) and hands only a sanitized path to the client form.
 */
export async function LoginFormSection({ searchParams }: { searchParams: SearchParams }) {
  const { returnTo, reason } = await searchParams;
  return (
    <div className="flex flex-col gap-6">
      {reason === "expired" ? <SessionEndedNotice /> : null}
      <LoginForm returnTo={safeReturnTo(returnTo)} />
    </div>
  );
}
