import { CircleAlert, RotateCw } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Button } from "./button";

type ErrorStateProps = {
  title?: string;
  description?: string;
  /** Shows a "Reintentar" button. Omit it when retrying cannot help. */
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
};

/** Replaces content that failed to load. Announced immediately (role="alert"). */
export function ErrorState({
  title = "Algo salió mal",
  description = "No pudimos cargar esta información. Inténtalo de nuevo en un momento.",
  onRetry,
  retrying = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn("flex flex-col items-center gap-3 px-6 py-10 text-center", className)}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-danger-subtle text-danger">
        <CircleAlert aria-hidden="true" className="size-6" />
      </span>
      <h2 className="text-title">{title}</h2>
      <p className="max-w-xs text-body text-text-muted">{description}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry} loading={retrying} className="mt-2">
          {retrying ? null : <RotateCw aria-hidden="true" className="size-4" />}
          Reintentar
        </Button>
      ) : null}
    </div>
  );
}
