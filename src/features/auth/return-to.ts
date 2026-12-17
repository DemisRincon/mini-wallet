/**
 * Where to go after signing in. Only paths of this same site are accepted, so a
 * crafted link like `/login?returnTo=https://evil.example` cannot send someone
 * elsewhere after they type their credentials (open redirect).
 */
const BASE = "http://mini-wallet.invalid";
const NOT_AFTER_LOGIN = ["/login", "/api"];

export function safeReturnTo(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 512) return null;
  // Must be a path; "//host" and "/\host" are protocol-relative URLs in browsers.
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return null;
  // Control characters (tabs, newlines) are stripped by browsers and can smuggle a host.
  if (/[\u0000-\u001f\u007f]/.test(raw)) return null;

  const url = new URL(raw, BASE);
  if (url.origin !== BASE) return null;
  // Dot segments are resolved: "/.//evil.example" comes out as "//evil.example", which
  // a browser reads as another host. Checked again on the normalized path (ADR-037).
  if (url.pathname.startsWith("//")) return null;
  if (
    NOT_AFTER_LOGIN.some(
      (prefix) => url.pathname === prefix || url.pathname.startsWith(`${prefix}/`),
    )
  ) {
    return null;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
