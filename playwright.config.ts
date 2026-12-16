import { randomBytes } from "node:crypto";
import { defineConfig, devices, type PlaywrightTestProject } from "@playwright/test";

/**
 * End-to-end tests (ADR-030) against the production build, as the Next guide
 * recommends. Run `bun run build` first (`bun run test:e2e` does both).
 *
 * Each project gets its own server: the mock database lives in memory (ADR-005) and
 * the login limit counts per server (G2), so projects never see each other's
 * transfers or attempts. Inside a project the tests run one at a time, because they
 * share that server's state.
 */
const CI = Boolean(process.env.CI);
// A throwaway key for this run: production refuses to start without one.
const SESSION_SECRET = process.env.E2E_SESSION_SECRET ?? randomBytes(32).toString("hex");

type Target = { name: string; port: number; use: PlaywrightTestProject["use"] };

const targets: Target[] = [
  { name: "desktop-chrome", port: 3210, use: { ...devices["Desktop Chrome"] } },
  // Mobile layout in Chromium: runs everywhere, including this Windows machine.
  { name: "mobile-chrome", port: 3211, use: { ...devices["Pixel 7"] } },
];
// WebKit (Safari on iPhone) runs in CI. Windows Smart App Control blocks its unsigned
// DLLs on the development machine (ADR-019, ADR-030); E2E_WEBKIT=1 forces it.
if (CI || process.env.E2E_WEBKIT === "1") {
  targets.push({ name: "mobile-safari", port: 3212, use: { ...devices["iPhone 14"] } });
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 30_000,
  expect: { timeout: 7_000 },
  use: {
    locale: "es-MX",
    timezoneId: "America/Mexico_City",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // Each target first signs in its demo accounts against its own server (auth.setup.ts).
  projects: targets.flatMap(({ name, port, use }) => {
    const baseURL = `http://localhost:${port}`;
    return [
      { name: `setup-${name}`, testMatch: /auth\.setup\.ts/, use: { ...use, baseURL } },
      { name, dependencies: [`setup-${name}`], use: { ...use, baseURL } },
    ];
  }),
  webServer: targets.map(({ port }) => ({
    command: "bun run start",
    url: `http://localhost:${port}/login`,
    // A fresh server every run: a reused one would carry the last run's transfers.
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      PORT: String(port),
      SESSION_SECRET,
      // Lets the tests force each confirmation scenario (ADR-014).
      MOCK_SCENARIOS_OVERRIDE: "true",
      // Short, but real: the "slow" and timeout paths still take time.
      MOCK_LATENCY_MS: "150",
    },
  })),
});
