"use client";

import { useTransition } from "react";
import { ErrorState } from "./error-state";

type SectionErrorFallbackProps = {
  title: string;
  description?: string;
  /** Re-fetches the section. Wrapped in a transition so the button shows progress. */
  onRetry: () => void;
};

/** What a section shows when its data failed to load. Never shows the error itself. */
export function SectionErrorFallback({ title, description, onRetry }: SectionErrorFallbackProps) {
  const [retrying, startTransition] = useTransition();
  return (
    <ErrorState
      title={title}
      description={description}
      retrying={retrying}
      onRetry={() => startTransition(onRetry)}
    />
  );
}
