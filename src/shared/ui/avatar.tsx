import { cva } from "class-variance-authority";
import { cn } from "@/shared/lib/cn";
import { avatarTone, initialsOf } from "./avatar.utils";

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
