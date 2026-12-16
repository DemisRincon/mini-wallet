import { describe, expect, it } from "@jest/globals";
import Page from "./page";

describe("root page", () => {
  it("redirects to /home (the proxy normally does it before rendering)", () => {
    expect(() => Page()).toThrow(
      expect.objectContaining({ digest: expect.stringContaining(";/home;") }),
    );
  });
});
