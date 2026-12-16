import "@testing-library/jest-dom/jest-globals";
import { afterEach, beforeEach, jest } from "@jest/globals";
import { cleanup } from "@testing-library/react";

// Testing Library only auto-cleans when Jest injects globals; this project imports
// them explicitly (injectGlobals: false), so the DOM is unmounted here after each test.
afterEach(cleanup);

// Every test starts with empty rate-limit counters (server/security/limits.ts keeps
// them on globalThis); cleared by key so jsdom tests do not load server modules.
beforeEach(() => {
  delete (globalThis as { __miniWalletLimits?: unknown }).__miniWalletLimits;
});

// Audit lines (server/audit, G8) go to console.info; the tests that check them spy on
// it themselves. Elsewhere they would only bury the test output.
beforeEach(() => {
  jest.spyOn(console, "info").mockImplementation(() => {});
});

// Mock services answer instantly in tests; set before src/server/env.ts is imported.
process.env.MOCK_LATENCY_MS ??= "0";
process.env.MOCK_SCENARIOS_OVERRIDE ??= "true";

// jsdom has no matchMedia; sonner (theme="system") and prefers-* checks need it.
// Every query reports "no match", i.e. light scheme and motion allowed.
if (typeof window !== "undefined" && !("matchMedia" in window)) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}
