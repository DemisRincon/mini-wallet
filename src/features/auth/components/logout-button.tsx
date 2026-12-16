import { LogOut } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { logout } from "../actions";

/**
 * Signs out through the `logout` Server Action; works without JavaScript.
 *
 * The text is the accessible name: visually hidden on small screens (icon only) and
 * shown from `sm` up. No `aria-label`, so the visible words always match the name
 * (WCAG 2.5.3, Label in Name): a voice-control user who says what they see reaches it.
 */
export function LogoutButton() {
  return (
    <form action={logout}>
      <Button type="submit" variant="ghost" size="sm">
        <LogOut aria-hidden className="size-4" />
        <span className="sr-only sm:not-sr-only">Cerrar sesión</span>
      </Button>
    </form>
  );
}
