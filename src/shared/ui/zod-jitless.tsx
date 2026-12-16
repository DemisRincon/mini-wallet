"use client";

import { z } from "zod";

// Runs once, when the browser loads this module, before any form validates.
//
// Zod 4 checks whether it can compile validators by calling `Function("")`. It catches
// the error and falls back without JIT, but under the strict CSP (ADR-029: no
// 'unsafe-eval') the browser still records a violation every time. Turning the JIT
// off up front means the check never runs. The forms validate a few fields, so
// compiling validators would gain nothing.
z.config({ jitless: true });

/**
 * Mounted once in the root layout so its module is part of the browser bundle.
 * Renders nothing.
 */
export function ZodJitless() {
  return null;
}
