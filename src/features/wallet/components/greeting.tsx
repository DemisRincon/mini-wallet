import { getCurrentUser } from "@/server/dal";

/** "Hola, Ana": the page title of Home. Reads the session, so render it behind Suspense. */
export async function Greeting() {
  const user = await getCurrentUser();
  return <h1 className="text-title">Hola, {user.name.split(" ")[0]}</h1>;
}
