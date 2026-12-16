/** @jest-environment node */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "@jest/globals";

/**
 * Guards the colour tokens in globals.css (ADR-016): every text/background pair the
 * UI uses must meet WCAG 2.2 AA in light and dark mode. If someone changes a token
 * and breaks contrast, CI fails.
 */
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

function tokensIn(block: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const [, name = "", value = ""] of block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)) {
    tokens.set(name, value.toLowerCase());
  }
  return tokens;
}

function blockAfter(marker: string): string {
  const start = css.indexOf(marker);
  if (start === -1) throw new Error(`"${marker}" not found in globals.css`);
  const open = css.indexOf("{", start + marker.length - 1);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`unbalanced block after "${marker}"`);
}

const themes = {
  light: tokensIn(blockAfter(":root {")),
  dark: tokensIn(blockAfter("@media (prefers-color-scheme: dark) {")),
};

/** WCAG 2.x relative luminance of an sRGB hex colour. */
function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const channel = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

const SURFACES = ["bg", "surface", "surface-raised"];
const TEXT = 4.5; // WCAG 1.4.3, normal text
const UI = 3; // WCAG 1.4.11, component boundaries and focus indicators

type Pair = readonly [foreground: string, background: string, minimum: number];

const pairs: readonly Pair[] = [
  ...SURFACES.flatMap((s): Pair[] => [
    ["text", s, TEXT],
    ["text-muted", s, TEXT],
    ["brand-text", s, TEXT],
    ["success", s, TEXT],
    ["danger", s, TEXT],
    ["warning", s, TEXT],
    ["info", s, TEXT],
    ["border-strong", s, UI],
    ["focus", s, UI],
  ]),
  ["brand-fg", "brand", TEXT],
  ["brand-fg", "brand-hover", TEXT],
  ["danger-fg", "danger-solid", TEXT],
  ["brand-text", "brand-subtle", TEXT],
  ["success", "success-subtle", TEXT],
  ["danger", "danger-subtle", TEXT],
  ["warning", "warning-subtle", TEXT],
  ["info", "info-subtle", TEXT],
  ...["brand-subtle", "success-subtle", "danger-subtle", "warning-subtle", "info-subtle"].map(
    (subtle): Pair => ["text", subtle, TEXT], // body text inside alerts and badges
  ),
];

describe.each(Object.entries(themes))("%s theme", (_name, tokens) => {
  it("defines every token used by the contrast checks", () => {
    const names = new Set(pairs.flatMap(([fg, bg]) => [fg, bg]));
    expect([...names].filter((name) => !tokens.has(name))).toEqual([]);
  });

  it.each(pairs)("%s on %s reaches %d:1", (foreground, background, minimum) => {
    const ratio = contrast(tokens.get(foreground) ?? "", tokens.get(background) ?? "");
    expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(minimum);
  });
});

describe("contrast formula", () => {
  it("matches the WCAG reference values", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });
});

describe("browser theme colour", () => {
  it("matches the --bg token of each colour scheme", async () => {
    const { viewport } = await import("./layout");

    expect(viewport.themeColor).toEqual([
      { media: "(prefers-color-scheme: light)", color: themes.light.get("bg") },
      { media: "(prefers-color-scheme: dark)", color: themes.dark.get("bg") },
    ]);
  });
});
