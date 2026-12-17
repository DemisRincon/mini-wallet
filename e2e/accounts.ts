import path from "node:path";

/** The shared demo password (ADR-034); the login page shows it too. */
export const DEMO_PASSWORD = "Demo1234!";

/** Demo accounts whose session is created once per project (auth.setup.ts). */
export const ACCOUNTS = [
  "ana.lopez@wallet.test",
  "mariana.ortiz@wallet.test",
  "elena.ruiz@wallet.test",
] as const;
export type Account = (typeof ACCOUNTS)[number];

/**
 * Where a project keeps an account's session. Each project has its own server, so its
 * own sessions: `desktop-chrome` and `setup-desktop-chrome` share the folder.
 */
export function sessionFile(projectName: string, account: Account): string {
  const target = projectName.replace(/^setup-/, "");
  return path.join(__dirname, ".auth", target, `${account}.json`);
}
