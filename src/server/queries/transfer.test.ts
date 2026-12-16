/** @jest-environment node */
import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

let sessionUser = "usr_demo";
jest.mock("@/server/dal", () => ({
  SESSION_ENDED_URL: "/login?reason=expired",
  verifySession: async () => ({ userId: sessionUser }),
}));

import { resetDb } from "@/server/db/mock-db";
import type * as Queries from "./transfer";

// Loaded after the mock: jest.mock is not hoisted above static imports here.
let queries: typeof Queries;
beforeAll(async () => {
  queries = await import("./transfer");
});
beforeEach(() => {
  resetDb();
  sessionUser = "usr_demo";
});

describe("getTransferFormData", () => {
  it("returns the signed-in person's id, balance and contacts", async () => {
    const data = await queries.getTransferFormData();
    expect(data).toMatchObject({ senderId: "usr_demo", balance: 1_248_050 });
    expect(data.contacts.map((c) => c.name)).toEqual([
      "Luis Pérez",
      "Sofía Ramírez",
      "Diego Cruz",
      "Valeria Torres",
    ]);
  });

  it("never sends the account behind a contact to the browser", async () => {
    const { contacts } = await queries.getTransferFormData();
    for (const contact of contacts) {
      expect(Object.keys(contact).sort()).toEqual(["id", "identifier", "name"]);
    }
  });

  it("follows the session: another person gets their own data", async () => {
    sessionUser = "usr_broke";
    const data = await queries.getTransferFormData();
    expect(data.senderId).toBe("usr_broke");
  });
});
