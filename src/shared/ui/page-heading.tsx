"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

/** Whether this document already showed a page: module state lives as long as the document. */
let shownBefore = false;

/**
 * Focus is lost when it is on `<body>`, or on an element no longer visible: the
 * button that started the navigation stays in the DOM inside the hidden `<Activity>`
 * of the page left behind, and the browser only moves focus off it later.
 */
function focusIsLost(active: Element | null): boolean {
  if (active === null || active === document.body) return true;
  return typeof active.checkVisibility === "function" && !active.checkVisibility();
}

/** Test-only: a new document. */
export function resetPageHeadingForTests(): void {
  shownBefore = false;
}

/**
 * The page's `<h1>`. When the person arrives by a client navigation (a new step, a link,
 * Back), it takes the focus, so keyboard and screen-reader users continue from the
 * new page's title instead of the top of the document: the element they activated is
 * gone and focus had fallen back to `<body>` (WCAG 2.4.3). Next's route announcer
 * already reads the title; this moves the reading position there too.
 *
 * - **Not on a document's first load:** the browser starts at the top, as people expect.
 * - **Never steals focus:** only when it was lost (on `<body>` or on an element that is
 *   no longer visible), not from a field the person already moved to.
 * - **Pages kept in `<Activity>`** re-run the effect when shown again, so Back is
 *   covered too (ADR-028).
 */
export function PageHeading({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!shownBefore) {
      shownBefore = true;
      return;
    }
    if (focusIsLost(document.activeElement)) ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1 ref={ref} tabIndex={-1} className={cn("outline-none", className)}>
      {children}
    </h1>
  );
}
