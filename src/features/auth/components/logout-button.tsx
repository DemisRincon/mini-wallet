import { LogOut } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { logout } from "../actions";

/** Signs out through the `logout` Server Action; works without JavaScript. */
export function LogoutButton() {
  return (
    <form action={logout}>
      <Button type="submit" variant="ghost" size="sm" aria-label="Cerrar sesión">
        <LogOut aria-hidden className="size-4" />
        <span className="hidden sm:inline">Salir</span>
      </Button>
    </form>
  );
}
