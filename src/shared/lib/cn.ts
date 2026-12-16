import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge only knows Tailwind's default scales. Without this, it reads
// `text-display` as a colour and drops it next to `text-text-muted` (see cn.test.ts).
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["display", "title", "body", "caption"] } },
});

/** Joins class names and resolves Tailwind conflicts: the last one wins. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
