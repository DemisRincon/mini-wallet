import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render } from "@testing-library/react";
import { DRAFT_STORAGE_KEY } from "@/features/transfers/draft/transfer-draft-store";
import type * as Fresh from "./fresh-document";
import type * as Marker from "./signed-in-marker";

const reloadDocument = jest.fn();
jest.mock("../signed-in-document", () => ({
  ...jest.requireActual<object>("../signed-in-document"),
  reloadDocument: () => reloadDocument(),
}));

let FreshDocument: typeof Fresh.FreshDocument;
let SignedInMarker: typeof Marker.SignedInMarker;
beforeAll(async () => {
  ({ FreshDocument } = await import("./fresh-document"));
  ({ SignedInMarker } = await import("./signed-in-marker"));
});
beforeEach(() => {
  reloadDocument.mockReset();
});

// The module state is the document's, so these run in order, like one browser tab.
describe("FreshDocument", () => {
  it("keeps a login page whose document never showed the signed-in area", () => {
    render(<FreshDocument />);
    expect(reloadDocument).not.toHaveBeenCalled();
  });

  it("loads the login page again once the signed-in area was shown in this document", () => {
    const wallet = render(<SignedInMarker />);
    wallet.unmount(); // signing out leaves the wallet
    render(<FreshDocument />);
    expect(reloadDocument).toHaveBeenCalledTimes(1);
  });

  it("deletes the transfer draft saved in this tab: it must not outlive the session", () => {
    sessionStorage.setItem(DRAFT_STORAGE_KEY, '{"state":{"contactId":"ct_demo_1"}}');
    render(<FreshDocument />);
    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();
  });
});
