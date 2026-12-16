"use client";

import { catchError, type ErrorInfo } from "next/error";
import { SectionErrorFallback } from "./section-error-fallback";

type SectionErrorBoundaryProps = { title: string; description?: string };

/**
 * Error boundary for one section of a page (Next's `catchError`): a failing
 * balance does not take the movements down with it. `catchError` lets
 * `redirect()` and `notFound()` through, and `retry()` re-fetches the Server
 * Components inside. The error is not shown: its message is internal, and in
 * production React replaces it anyway.
 */
export const SectionErrorBoundary = catchError(
  (props: SectionErrorBoundaryProps, { retry }: ErrorInfo) => (
    <SectionErrorFallback {...props} onRetry={retry} />
  ),
);
