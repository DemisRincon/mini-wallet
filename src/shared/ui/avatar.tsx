import { cva } from "class-variance-authority";
import { cn } from "@/shared/lib/cn";

// Tones reuse the tested "-subtle" pairs (theme.test.ts). Danger is left out so no
// contact ever looks like an error.
const TONES = ["brand", "success", "info", "warning"] as const;
type AvatarTone = (typeof TONES)[number];

const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none",
  {
    variants: {
      tone: {
        brand: "bg-brand-subtle text-brand-text",
        success: "bg-success-subtle text-success",
        info: "bg-info-subtle text-info",
        warning: "bg-warning-subtle text-warning",
      },
      size: { md: "size-10 text-caption", lg: "size-14 text-title" },
    },
    defaultVariants: { size: "md" },
  },
);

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
  return TONES[hash % TONES.length] ?? "brand";
}

type AvatarProps = { name: string; size?: "md" | "lg"; className?: string };

export function Avatar({ name, size, className }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(avatarVariants({ tone: avatarTone(name), size }), className)}
    >
      {initialsOf(name)}
    </span>
  );
}
