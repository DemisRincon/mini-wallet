import { redirect } from "next/navigation";

// The proxy sends "/" to /home or /login before this renders; this is the fallback.
export default function Page() {
  redirect("/home");
}
