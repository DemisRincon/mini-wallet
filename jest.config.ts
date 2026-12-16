import type { Config } from "jest";
import nextJest from "next/jest.js";

// next/jest compiles with SWC (the same compiler as `next build`), loads next.config
// and .env files, and mocks styles, images and next/font. See ADR-019.
const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.ts"],
  testMatch: ["<rootDir>/src/**/*.test.{ts,tsx}"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^server-only$": "<rootDir>/src/test/empty-module.ts",
  },
  // Explicit imports from "@jest/globals" are used instead of injected globals.
  injectGlobals: false,
  clearMocks: true,
  restoreMocks: true,
  coverageProvider: "v8",
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.test.{ts,tsx}",
    "!src/test/**",
    "!src/app/**/layout.tsx",
  ],
  coverageReporters: ["text", "html", "lcov"],
};

// Exported this way so next/jest can load the (async) Next.js config.
export default createJestConfig(config);
