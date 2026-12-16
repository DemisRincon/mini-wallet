import type { Transaction } from "@/domain/transaction.types";
import { formatTime } from "@/shared/lib/dates";
import { Avatar } from "@/shared/ui/avatar";
import { ListItem } from "@/shared/ui/list-item";
import { Money } from "@/shared/ui/money";
import { StatusPill } from "@/shared/ui/status-pill";

const VERB: Record<Transaction["direction"], string> = {
  incoming: "Recibiste",
  outgoing: "Enviaste",
};

/** One movement: who, when, how much and, unless it completed, its status. */
export function TransactionItem({ transaction }: { transaction: Transaction }) {
  const { counterparty, direction, amount, status, createdAt } = transaction;
  return (
    <ListItem
      leading={<Avatar name={counterparty.name} />}
      title={counterparty.name}
      description={`${VERB[direction]} · ${formatTime(new Date(createdAt))}`}
      trailing={
        <div className="flex flex-col items-end gap-1">
          <Money amount={amount} direction={direction} />
          {status === "completed" ? null : <StatusPill status={status} />}
        </div>
      }
    />
  );
}
