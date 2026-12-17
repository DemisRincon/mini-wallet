import { describe, expect, it } from "@jest/globals";
import type { ContactDto } from "./contracts";
import { filterContacts, normalizeSearch } from "./search";

const contacts: ContactDto[] = [
  { id: "c1", name: "Luis Pérez", identifier: { kind: "phone", value: "5534567890" } },
  {
    id: "c2",
    name: "Sofía Ramírez",
    identifier: { kind: "email", value: "sofia.ramirez@wallet.test" },
  },
  { id: "c3", name: "Diego Cruz", identifier: { kind: "phone", value: "5556789012" } },
];
const names = (list: ContactDto[]) => list.map((c) => c.name);

describe("filterContacts", () => {
  it("returns everyone for an empty query", () => {
    expect(filterContacts(contacts, "  ", null)).toHaveLength(3);
  });

  it("ignores case and accents", () => {
    expect(normalizeSearch("  SOFÍA ")).toBe("sofia");
    expect(names(filterContacts(contacts, "sofia", null))).toEqual(["Sofía Ramírez"]);
    expect(names(filterContacts(contacts, "PÉREZ", null))).toEqual(["Luis Pérez"]);
  });

  it("finds phones by their digits, however they are typed", () => {
    expect(names(filterContacts(contacts, "55 6789", null))).toEqual(["Diego Cruz"]);
  });

  it("finds emails", () => {
    expect(names(filterContacts(contacts, "sofia.ramirez@", null))).toEqual(["Sofía Ramírez"]);
  });

  it("does not match phones with a query that has no digits", () => {
    expect(filterContacts(contacts, "zz", null)).toEqual([]);
  });

  it("keeps the selected contact visible", () => {
    expect(names(filterContacts(contacts, "diego", "c1"))).toEqual(["Luis Pérez", "Diego Cruz"]);
  });
});
