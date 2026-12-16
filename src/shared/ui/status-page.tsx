import { CircleAlert, SearchX, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { PageHeading } from "./page-heading";

const tones = {
  neutral: { icon: SearchX, className: "bg-brand-subtle text-brand-text" },
  danger: { icon: CircleAlert, className: "bg-danger-subtle text-danger" },
} satisfies Record<string, { icon: LucideIcon; className: string }>;

type StatusPageProps = {
  title: string;
  description: ReactNode;
  tone?: keyof typeof tones;
  /** The way out: a link home, a retry. */
  actions: ReactNode;
  className?: string;
};

/**
 * A whole page that replaces the content: not found, or an error the page could not
 * recover from. Its title is the page's `<h1>`, which takes the focus after a
 * navigation (ADR-031). Renders no `<main>`: the caller decides, since inside the
 * wallet layout there already is one.
 */
export function StatusPage({
  title,
  description,
  tone = "neutral",
  actions,
  className,
}: StatusPageProps) {
  const { icon: Icon, className: toneClassName } = tones[tone];
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-12 text-center", className)}>
      <span className={cn("flex size-12 items-center justify-center rounded-full", toneClassName)}>
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <PageHeading className="text-title">{title}</PageHeading>
      <div className="max-w-sm text-body text-text-muted">{description}</div>
      <div className="mt-2 flex w-full max-w-xs flex-col gap-2">{actions}</div>
    </div>
  );
}
