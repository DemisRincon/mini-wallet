import type { MeResponse } from "@/features/wallet/contracts";
import { getServices } from "@/server/container";
import { handle, withSession } from "@/server/http/handler";
import { problem } from "@/server/http/problem";

/** The signed-in user and their balance. */
export const GET = handle(
  withSession(async ({ userId, requestId }) => {
    const summary = await getServices().wallet.getSummary(userId);
    if (!summary.ok) {
      return summary.error === "ACCOUNT_NOT_FOUND"
        ? problem("UNAUTHORIZED", { requestId })
        : problem("SERVICE_UNAVAILABLE", { requestId });
    }
    const { user, balance } = summary.value;
    return Response.json({
      user: { name: user.name, identifier: user.identifier },
      balance,
    } satisfies MeResponse);
  }),
);
