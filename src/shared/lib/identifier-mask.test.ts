import { describe, expect, it } from "@jest/globals";
import { formatIdentifier, maskIdentifier } from "./identifier-mask";

describe("maskIdentifier (G6)", () => {
  it("keeps the area code and the last four digits of a phone", () => {
    expect(maskIdentifier({ kind: "phone", value: "5534567890" })).toBe("55 •••• 7890");
  });

  it("keeps two letters and the domain of an email", () => {
    expect(maskIdentifier({ kind: "email", value: "luis.perez@wallet.test" })).toBe(
      "lu•••@wallet.test",
    );
  });

  it("never shows a short local part whole", () => {
    expect(maskIdentifier({ kind: "email", value: "ab@x.mx" })).toBe("a•••@x.mx");
    expect(maskIdentifier({ kind: "email", value: "a@x.mx" })).toBe("a•••@x.mx");
  });
});

describe("formatIdentifier", () => {
  it("groups a phone as people write it in Mexico", () => {
    expect(formatIdentifier({ kind: "phone", value: "5534567890" })).toBe("55 3456 7890");
  });

  it("leaves an email as is", () => {
    expect(formatIdentifier({ kind: "email", value: "luis.perez@wallet.test" })).toBe(
      "luis.perez@wallet.test",
    );
  });
});
