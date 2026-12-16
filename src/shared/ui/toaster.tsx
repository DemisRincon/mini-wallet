import type { CSSProperties } from "react";
import { Toaster as SonnerToaster } from "sonner";

// Sonner reads its colours from CSS variables; pointing them at the design tokens
// (ADR-016) makes toasts follow the theme, including dark mode, with no !important.
const tokens = {
  "--normal-bg": "var(--surface)",
  "--normal-text": "var(--text)",
  "--normal-border": "var(--border)",
  "--success-bg": "var(--success-subtle)",
  "--success-text": "var(--success)",
  "--success-border": "var(--success-subtle)",
  "--error-bg": "var(--danger-subtle)",
  "--error-text": "var(--danger)",
  "--error-border": "var(--danger-subtle)",
  "--warning-bg": "var(--warning-subtle)",
  "--warning-text": "var(--warning)",
  "--warning-border": "var(--warning-subtle)",
  "--info-bg": "var(--info-subtle)",
  "--info-text": "var(--info)",
  "--info-border": "var(--info-subtle)",
  fontFamily: "var(--font-sans)",
} as CSSProperties;

/**
 * The app's only toaster, mounted once in the root layout. Call `toast()` from
 * sonner in client code. Toasts confirm actions; errors that need a decision
 * (insufficient funds, timeout) are shown in the page, not in a toast.
 */
export function Toaster() {
  return (
    <SonnerToaster
      theme="system"
      position="top-center"
      richColors
      closeButton
      containerAriaLabel="Notificaciones"
      toastOptions={{ closeButtonAriaLabel: "Cerrar notificación" }}
      style={tokens}
    />
  );
}
