import { safeReturnTo } from "../return-to";
import { LoginForm } from "./login-form";

type SearchParams = Promise<{ returnTo?: string | string[] }>;

/**
 * Server Component that reads `?returnTo=` (request-time data, so it renders behind
 * Suspense with Cache Components) and hands only a sanitized path to the client form.
 */
export async function LoginFormSection({ searchParams }: { searchParams: SearchParams }) {
  const { returnTo } = await searchParams;
  return <LoginForm returnTo={safeReturnTo(returnTo)} />;
}
