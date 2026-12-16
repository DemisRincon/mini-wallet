"use client";

import { useState } from "react";
import { ErrorState } from "@/shared/ui/error-state";

/** The error state with its retry going through the busy state. */
export function RetryDemo() {
  const [retrying, setRetrying] = useState(false);
  return (
    <ErrorState
      description="No pudimos cargar tus movimientos."
      retrying={retrying}
      onRetry={() => {
        setRetrying(true);
        setTimeout(() => setRetrying(false), 1500);
      }}
    />
  );
}
