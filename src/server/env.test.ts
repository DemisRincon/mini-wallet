import { describe, expect, it } from "@jest/globals";
import { parseServerEnv } from "./env";

describe("parseServerEnv", () => {
  it("applies safe defaults when optional variables are missing", () => {
    expect(parseServerEnv({})).toEqual({
      NODE_ENV: "development",
      MOCK_LATENCY_MS: 600,
      MOCK_SCENARIOS_OVERRIDE: false,
    });
  });

  it("coerces strings from process.env into typed values", () => {
    const env = parseServerEnv({
      NODE_ENV: "production",
      MOCK_LATENCY_MS: "250",
      MOCK_SCENARIOS_OVERRIDE: "true",
    });

    expect(env).toEqual({
      NODE_ENV: "production",
      MOCK_LATENCY_MS: 250,
      MOCK_SCENARIOS_OVERRIDE: true,
    });
  });

  it.each([["-1"], ["10001"], ["1.5"], ["abc"]])("rejects an invalid latency (%s)", (value) => {
    expect(() => parseServerEnv({ MOCK_LATENCY_MS: value })).toThrow(/MOCK_LATENCY_MS/);
  });

  it("rejects a value that is not a boolean for the scenario override", () => {
    expect(() => parseServerEnv({ MOCK_SCENARIOS_OVERRIDE: "maybe" })).toThrow(
      /MOCK_SCENARIOS_OVERRIDE/,
    );
  });

  it("rejects an unknown NODE_ENV", () => {
    expect(() => parseServerEnv({ NODE_ENV: "staging" })).toThrow(/NODE_ENV/);
  });
});
