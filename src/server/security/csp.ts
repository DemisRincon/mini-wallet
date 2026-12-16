/**
 * Content-Security-Policy of every page (ADR-022, G1; ADR-029). Pure, so the proxy can
 * use it without loading the server's services.
 *
 * - Scripts: only those carrying this request's nonce, plus what they load
 *   (`'strict-dynamic'`). An injected `<script>` or `onclick=` never runs.
 * - Styles: `'unsafe-inline'` is accepted on purpose. Sonner injects its CSS at
 *   runtime without a nonce, and injected CSS cannot run code.
 * - No plugins, no `<base>` rewriting, forms only to this site, never inside a frame.
 * - `'unsafe-eval'` only in development: React uses `eval` there for error stacks.
 */
export function contentSecurityPolicy(nonce: string, { dev }: { dev: boolean }): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** 128 random bits, base64: a new one for every page request. */
export function newNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}
