import { describe, expect, it } from "@jest/globals";
import { render } from "@testing-library/react";
import { z } from "zod";
import { ZodJitless } from "./zod-jitless";

describe("ZodJitless", () => {
  it("turns off Zod's JIT, so it never calls Function() under the CSP", () => {
    render(<ZodJitless />);
    expect(z.config().jitless).toBe(true);
  });

  it("renders nothing", () => {
    const { container } = render(<ZodJitless />);
    expect(container).toBeEmptyDOMElement();
  });
});
