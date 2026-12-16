import { getCurrentUser } from "@/server/dal";
import { HeaderUser } from "./header-user";

/** Server Component: reads the session through the DAL, so render it behind Suspense. */
export async function SignedInUser() {
  const user = await getCurrentUser();
  return <HeaderUser name={user.name} />;
}
