import { transactionsQuerySchema, type TransactionsResponse } from "@/features/wallet/contracts";
import { getServices } from "@/server/container";
import { handle, validationProblem, withSession } from "@/server/http/handler";
import { problem } from "@/server/http/problem";
import { toTransactionDto } from "@/server/http/serialize";

/** History, newest first, paginated with an opaque cursor: `?cursor=…&limit=20`. */
export const GET = handle(
  withSession(async ({ request, userId, requestId }) => {
    const query = transactionsQuerySchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    if (!query.success) return validationProblem(query.error, requestId);

    const page = await getServices().wallet.listTransactions(userId, query.data);
    if (!page.ok) {
      switch (page.error) {
        case "INVALID_CURSOR":
          return problem("INVALID_CURSOR", { requestId });
        case "ACCOUNT_NOT_FOUND":
          return problem("UNAUTHORIZED", { requestId });
        case "SERVICE_UNAVAILABLE":
          return problem("SERVICE_UNAVAILABLE", { requestId });
      }
    }
    return Response.json({
      items: page.value.items.map(toTransactionDto),
      nextCursor: page.value.nextCursor,
    } satisfies TransactionsResponse);
  }),
);
