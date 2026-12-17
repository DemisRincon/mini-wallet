import { cva } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type Tone = "info" | "success" | "warning" | "danger";

const alertVariants = cva("flex gap-3 rounded-md p-4 text-body", {
  variants: {
    tone: {
      info: "bg-info-subtle text-info",
      success: "bg-success-subtle text-success",
      warning: "bg-warning-subtle text-warning",
      danger: "bg-danger-subtle text-danger",
    },
  },
});

const ICONS: Record<Tone, LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
};

type AlertProps = {
  tone: Tone;
  title: string;
  children?: ReactNode;
  className?: string;
  /**
   * Overrides the role the tone implies. A warning that is on screen from the start
   * (not the answer to an action) uses "status", so it is not announced as urgent.
   */
  role?: "alert" | "status";
};

/**
 * Inline message. Problems (danger, warning) interrupt screen readers with
 * role="alert"; information and confirmations wait their turn with role="status".
 */
export function Alert({ tone, title, children, className, role }: AlertProps) {
  const Icon = ICONS[tone];
  const urgent = tone === "danger" || tone === "warning";

  return (
    <div
      role={role ?? (urgent ? "alert" : "status")}
      className={cn(alertVariants({ tone }), className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">{title}</p>
        {children ? <div className="text-text">{children}</div> : null}
      </div>
    </div>
  );
}
