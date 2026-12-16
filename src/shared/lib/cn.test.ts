import { describe, expect, it } from "@jest/globals";
import { cn } from "./cn";

describe("cn", () => {
  it("joins conditional classes", () => {
    expect(cn("a", false, undefined, { b: true, c: false })).toBe("a b");
  });

  it("lets a later class override a conflicting earlier one", () => {
    // Compared as a set: prettier-plugin-tailwindcss sorts the classes inside cn() calls.
    expect(cn("bg-brand px-2", "bg-danger-solid px-4").split(" ").sort()).toEqual([
      "bg-danger-solid",
      "px-4",
    ]);
  });

  // The type scale is custom (ADR-016): tailwind-merge must know that `text-display`
  // is a font size and `text-text-muted` a colour, or it drops one of them.
  it("keeps a font size and a colour together", () => {
    expect(cn("text-display text-text-muted")).toBe("text-display text-text-muted");
    expect(cn("text-caption text-danger")).toBe("text-caption text-danger");
  });

  it("resolves conflicts inside the custom type scale", () => {
    expect(cn("text-body", "text-caption")).toBe("text-caption");
  });
});
