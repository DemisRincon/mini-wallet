"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { getTransferStatus, sendTransfer } from "./api";
import {
  canResend,
  canVerify,
  classifySubmissionFailure,
  INITIAL_SUBMISSION,
  submissionReducer,
} from "./submission";
import type { Scenario } from "./contracts";
import type { ScenarioChoice, TransferRequest } from "./submission.types";

/** After this long without an answer the UI says it is taking longer than usual. */
export const SLOW_AFTER_MS = 3_000;

/**
 * Sends the transfer and tracks how it ends (ADR-025: submission state is local to the
 * step, in a reducer). The same request, with the same idempotency key, is used for
 * every retry, so retrying after a network error or a timeout never charges twice.
 *
 * - `submit` sends, or resends after a failure where that is safe.
 * - `verify` asks the server how a timed-out transfer ended, before offering a retry.
 *
 * `scenario` (ADR-035) decides the first send only. A retry after a picked failure
 * asks for success, so the reviewer also sees how the app recovers; with "random"
 * every send is drawn.
 */
export function useTransferSubmission(
  request: TransferRequest,
  {
    scenario = "random",
    slowAfterMs = SLOW_AFTER_MS,
  }: { scenario?: ScenarioChoice; slowAfterMs?: number } = {},
) {
  const [state, dispatch] = useReducer(submissionReducer, INITIAL_SUBMISSION);
  // The reducer ignores a second submit, but two clicks in the same tick both read the
  // old state; the ref closes that gap before any request starts.
  const inFlight = useRef(false);
  const slowTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The choice in force when the first send left; later changes do not apply.
  const picked = useRef<ScenarioChoice | null>(null);

  useEffect(() => () => clearTimeout(slowTimer.current), []);

  const run = useCallback(
    async (action: "submit" | "verify") => {
      if (inFlight.current) return;
      if (action === "submit" ? !canResend(state) : !canVerify(state)) return;
      inFlight.current = true;
      dispatch({ type: action });
      slowTimer.current = setTimeout(() => dispatch({ type: "slow" }), slowAfterMs);

      let forced: Scenario | undefined;
      if (action === "submit") {
        const first = picked.current === null;
        picked.current ??= scenario;
        if (picked.current !== "random") forced = first ? picked.current : "success";
      }
      const result =
        action === "submit"
          ? await sendTransfer(request, forced)
          : await getTransferStatus(request.key);

      clearTimeout(slowTimer.current);
      inFlight.current = false;
      if (result.ok) {
        dispatch({ type: "succeeded", transfer: result.value });
      } else if (action === "verify" && result.error.code === "NOT_FOUND") {
        dispatch({ type: "failed", failure: { kind: "not_completed" } });
      } else {
        dispatch({ type: "failed", failure: classifySubmissionFailure(result.error, request.key) });
      }
    },
    [request, scenario, slowAfterMs, state],
  );

  const submit = useCallback(() => void run("submit"), [run]);
  const verify = useCallback(() => void run("verify"), [run]);
  return { state, submit, verify };
}
