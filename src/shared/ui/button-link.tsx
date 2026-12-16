import type { VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";
import { buttonVariants } from "./button.variants";

type ButtonLinkProps = ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>;

/**
 * Navigation that looks like a button ("Enviar dinero"). It stays a link, so it
 * prefetches, opens in a new tab and is announced as a link: a <button> that
 * navigates would lose all three.
 */
export function ButtonLink({ variant, size, fullWidth, className, ...props }: ButtonLinkProps) {
  return (
    <Link {...props} className={cn(buttonVariants({ variant, size, fullWidth }), className)} />
  );
}
