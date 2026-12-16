// Tones reuse the tested "-subtle" pairs (theme.test.ts). Danger is left out so no
// contact ever looks like an error.
export const AVATAR_TONES = ["brand", "success", "info", "warning"] as const;
export type AvatarTone = (typeof AVATAR_TONES)[number];

/** "Ana María López" → "AM". Works with accented letters. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const initials = words
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toLocaleUpperCase("es-MX") ?? "")
    .join("");
  return initials || "?";
}

/** Same name, same colour: a stable hash of the name picks the tone. */
export function avatarTone(name: string): AvatarTone {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? "brand";
}
