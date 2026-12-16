"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type TextFieldProps = Omit<ComponentProps<"input">, "size"> & {
  label: string;
  hint?: string;
  /** When present the field is invalid and the message is announced with it. */
  error?: string;
  /** Decorative content before the value, such as "$". Hidden from screen readers. */
  startAdornment?: ReactNode;
};

export function TextField({
  label,
  hint,
  error,
  startAdornment,
  id,
  className,
  "aria-describedby": describedByProp,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const describedBy = [errorId, hintId, describedByProp].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-caption font-medium text-text">
        {label}
      </label>
      <div
        className={cn(
          "flex h-11 items-center gap-2 rounded-md border bg-surface px-3 transition-colors",
          "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus",
          error ? "border-danger" : "border-border-strong",
          props.disabled && "opacity-60",
        )}
      >
        {startAdornment ? (
          <span aria-hidden="true" className="text-body text-text-muted">
            {startAdornment}
          </span>
        ) : null}
        <input
          {...props}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-full w-full min-w-0 bg-transparent text-body text-text outline-none placeholder:text-text-muted disabled:cursor-not-allowed"
        />
      </div>
      {error ? (
        <p id={errorId} className="text-caption text-danger">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-caption text-text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
