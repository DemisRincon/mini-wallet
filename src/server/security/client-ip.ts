/**
 * The client address for the per-IP login limit (ADR-022, G2; G11 review).
 *
 * - **On Vercel** the platform overwrites `x-forwarded-for`; its first entry is the
 *   real client and cannot be forged.
 * - **Anywhere else** (`next start` on a laptop) Next only fills the header when it is
 *   missing, so a client could send a new value with every attempt and never hit the
 *   limit. There every request shares one bucket: the limit only gets stricter. The
 *   per-identifier limit still protects each account.
 */
export function clientIp(forwardedFor: string | null, trustForwardedFor: boolean): string {
  if (!trustForwardedFor) return "shared";
  return forwardedFor?.split(",")[0]?.trim() || "shared";
}
