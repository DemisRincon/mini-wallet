import { getCurrentUser } from "@/server/dal";
import { PageHeading } from "@/shared/ui/page-heading";

/** "Hola, Ana": the page title of Home. Reads the session, so render it behind Suspense. */
export async function Greeting() {
  const user = await getCurrentUser();
  return <PageHeading className="text-title">Hola, {user.name.split(" ")[0]}</PageHeading>;
}
