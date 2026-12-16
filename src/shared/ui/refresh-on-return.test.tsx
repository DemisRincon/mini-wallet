import { beforeAll, describe, expect, it, jest } from "@jest/globals";
import { render } from "@testing-library/react";
import { Activity } from "react";
import type * as Refresh from "./refresh-on-return";

const refresh = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

let RefreshOnReturn: typeof Refresh.RefreshOnReturn;
beforeAll(async () => {
  ({ RefreshOnReturn } = await import("./refresh-on-return"));
});

const page = (mode: "visible" | "hidden") => (
  <Activity mode={mode}>
    <RefreshOnReturn />
  </Activity>
);

describe("RefreshOnReturn", () => {
  it("does not refresh on the first visit, and refreshes every time the page comes back", () => {
    const { rerender } = render(page("visible"));
    expect(refresh).not.toHaveBeenCalled();
    rerender(page("hidden"));
    expect(refresh).not.toHaveBeenCalled();
    rerender(page("visible"));
    expect(refresh).toHaveBeenCalledTimes(1);
    rerender(page("hidden"));
    rerender(page("visible"));
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});
