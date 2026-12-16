import { Alert } from "@/shared/ui/alert";

/**
 * Shown on the login page when a session ended without the person signing out
 * (15 idle minutes, the 2-hour limit, or a revoked session; ADR-022, G4/G5). It says
 * what happened without saying which of those it was.
 */
export function SessionEndedNotice() {
  return (
    <Alert tone="info" title="Tu sesión terminó">
      Por seguridad, cerramos tu sesión. Vuelve a entrar para continuar.
    </Alert>
  );
}
