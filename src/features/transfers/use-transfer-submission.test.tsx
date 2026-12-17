import type { Cents } from "@/domain/money/money.types";
import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, renderHook, waitFor } from "@testing-library/react";
import { err, ok } from "@/domain/shared/result";
import type { Result } from "@/domain/shared/result.types";
import type { ApiFailure } from "@/shared/api/client.types";
import type { Scenario, TransferDto } from "./contracts";
import type { ScenarioChoice, TransferRequest } from "./submission.types";
import type * as Hook from "./use-transfer-submission";

type Outcome = Result<TransferDto, ApiFailure>;
const sendTransfer = jest.fn<(request: TransferRequest, scenario?: Scenario) => Promise<Outcome>>();
const getTransferStatus = jest.fn<(key: string) => Promise<Outcome>>();
// The HTTP layer is tested on its own (client.test.ts); here the hook is tested
// against the module boundary, which is what the component sees.
jest.mock("./api", () => ({
  sendTransfer: (...args: [TransferRequest, Scenario?]) => sendTransfer(...args),
  getTransferStatus: (key: never) => getTransferStatus(key),
}));

let useTransferSubmission: typeof Hook.useTransferSubmission;
beforeAll(async () => {
  ({ useTransferSubmission } = await import("./use-transfer-submission"));
});
beforeEach(() => {
  sendTransfer.mockReset();
  getTransferStatus.mockReset();
});

const REQUEST: TransferRequest = {
  key: "0b5c1f7e-4d2a-4c3b-9e8f-1a2b3c4d5e6f",
  contactId: "ct_luis",
  amount: 125_050 as Cents,
};
const TRANSFER = { transactionId: "tx_1", idempotencyKey: REQUEST.key } as TransferDto;
const failure = (code: ApiFailure["code"]): Outcome =>
  err({ code, title: "x", status: 500, retryable: false, requestId: "abcdef12-x" });

/** A promise the test settles by hand, to look at the state while it is pending. */
function deferred() {
  let resolve!: (value: Outcome) => void;
  const promise = new Promise<Outcome>((r) => (resolve = r));
  return { promise, resolve };
}

function setup(slowAfterMs?: number, scenario?: ScenarioChoice) {
  return renderHook(() => useTransferSubmission(REQUEST, { slowAfterMs, scenario }));
}

describe("useTransferSubmission", () => {
  it("sends the request with its key and ends in success", async () => {
    sendTransfer.mockResolvedValue(ok(TRANSFER));
    const { result } = setup();
    act(() => result.current.submit());
    expect(result.current.state).toEqual({ status: "submitting", slow: false });
    await waitFor(() =>
      expect(result.current.state).toEqual({ status: "succeeded", transfer: TRANSFER }),
    );
    expect(sendTransfer).toHaveBeenCalledWith(REQUEST, undefined);
  });

  it("sends once even if submit is called twice in the same tick", async () => {
    const pending = deferred();
    sendTransfer.mockReturnValue(pending.promise);
    const { result } = setup();
    act(() => {
      result.current.submit();
      result.current.submit();
    });
    act(() => result.current.submit());
    expect(sendTransfer).toHaveBeenCalledTimes(1);
    await act(async () => pending.resolve(ok(TRANSFER)));
    expect(result.current.state.status).toBe("succeeded");
  });

  it("says it is slow after a while, and stops the timer when the answer arrives", async () => {
    jest.useFakeTimers();
    try {
      const pending = deferred();
      sendTransfer.mockReturnValue(pending.promise);
      const { result } = setup(3_000);
      act(() => result.current.submit());
      act(() => jest.advanceTimersByTime(2_999));
      expect(result.current.state).toEqual({ status: "submitting", slow: false });
      act(() => jest.advanceTimersByTime(1));
      expect(result.current.state).toEqual({ status: "submitting", slow: true });
      await act(async () => pending.resolve(ok(TRANSFER)));
      act(() => jest.advanceTimersByTime(10_000));
      expect(result.current.state.status).toBe("succeeded");
    } finally {
      jest.useRealTimers();
    }
  });

  it("retries a network error with the same key", async () => {
    sendTransfer
      .mockResolvedValueOnce(failure("NETWORK_ERROR"))
      .mockResolvedValueOnce(ok(TRANSFER));
    const { result } = setup();
    act(() => result.current.submit());
    await waitFor(() =>
      expect(result.current.state).toEqual({ status: "failed", failure: { kind: "network" } }),
    );
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.state.status).toBe("succeeded"));
    expect(sendTransfer.mock.calls).toEqual([[REQUEST], [REQUEST]]);
  });

  it.each<[ApiFailure["code"], string]>([
    ["INSUFFICIENT_FUNDS", "insufficient_funds"],
    ["UNKNOWN", "unknown"],
    ["UNAUTHORIZED", "session_expired"],
  ])("does not resend after %s", async (code, kind) => {
    sendTransfer.mockResolvedValue(failure(code));
    const { result } = setup();
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.state.status).toBe("failed"));
    expect(result.current.state).toMatchObject({ failure: { kind } });
    act(() => result.current.submit());
    expect(sendTransfer).toHaveBeenCalledTimes(1);
  });

  it("after a timeout, verifying finds the transfer that did go through", async () => {
    sendTransfer.mockResolvedValue(failure("TIMEOUT"));
    getTransferStatus.mockResolvedValue(ok(TRANSFER));
    const { result } = setup();
    act(() => result.current.submit());
    await waitFor(() =>
      expect(result.current.state).toEqual({ status: "failed", failure: { kind: "timeout" } }),
    );
    // Sending again is not offered until the status is known.
    act(() => result.current.submit());
    expect(sendTransfer).toHaveBeenCalledTimes(1);

    act(() => result.current.verify());
    expect(result.current.state).toEqual({ status: "verifying" });
    await waitFor(() => expect(result.current.state.status).toBe("succeeded"));
    expect(getTransferStatus).toHaveBeenCalledWith(REQUEST.key);
  });

  it("after a timeout that did not go through, allows sending again with the same key", async () => {
    sendTransfer.mockResolvedValueOnce(failure("TIMEOUT")).mockResolvedValueOnce(ok(TRANSFER));
    getTransferStatus.mockResolvedValue(failure("NOT_FOUND"));
    const { result } = setup();
    act(() => result.current.submit());
    await waitFor(() =>
      expect(result.current.state).toMatchObject({ failure: { kind: "timeout" } }),
    );
    act(() => result.current.verify());
    await waitFor(() =>
      expect(result.current.state).toMatchObject({ failure: { kind: "not_completed" } }),
    );
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.state.status).toBe("succeeded"));
    expect(sendTransfer.mock.calls).toEqual([[REQUEST], [REQUEST]]);
  });

  it("verify does nothing unless the last attempt timed out", () => {
    const { result } = setup();
    act(() => result.current.verify());
    expect(getTransferStatus).not.toHaveBeenCalled();
    expect(result.current.state).toEqual({ status: "idle" });
  });
});

describe("useTransferSubmission — picked scenario (ADR-035)", () => {
  it("sends no scenario when the draw is random, on every attempt", async () => {
    sendTransfer.mockResolvedValue(failure("NETWORK_ERROR"));
    const { result } = setup();
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.state.status).toBe("failed"));
    act(() => result.current.submit());
    await waitFor(() => expect(sendTransfer).toHaveBeenCalledTimes(2));
    expect(sendTransfer.mock.calls.map((call) => call[1])).toEqual([undefined, undefined]);
  });

  it("forces the picked outcome on the first send and success on the retry", async () => {
    sendTransfer.mockResolvedValueOnce(failure("NETWORK_ERROR"));
    sendTransfer.mockResolvedValueOnce(ok(TRANSFER));
    const { result } = setup(undefined, "network_error");
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.state.status).toBe("failed"));
    act(() => result.current.submit());
    await waitFor(() =>
      expect(result.current.state).toEqual({ status: "succeeded", transfer: TRANSFER }),
    );
    expect(sendTransfer.mock.calls).toEqual([
      [REQUEST, "network_error"],
      [REQUEST, "success"],
    ]);
  });
});
