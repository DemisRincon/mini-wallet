"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * With Cache Components, Next keeps pages the person left inside React `<Activity>`
 * and shows them again, as they were, on Back. For pages that show money that would
 * mean an old balance after a transfer. Effects run again when a hidden page becomes
 * visible, so on every return (not the first mount) this asks the server for fresh
 * Server Components. Renders nothing.
 */
export function RefreshOnReturn() {
  const router = useRouter();
  const shownBefore = useRef(false);

  useEffect(() => {
    if (shownBefore.current) router.refresh();
    shownBefore.current = true;
  }, [router]);

  return null;
}
