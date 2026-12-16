import type { TransactionGroup } from "../wallet.types";
import { TransactionItem } from "./transaction-item";

/** Movements grouped by day; each day is a labeled list for screen readers. */
export function TransactionList({ groups }: { groups: readonly TransactionGroup[] }) {
  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => (
        <section key={group.day} aria-labelledby={`dia-${group.day}`} className="flex flex-col">
          <h3 id={`dia-${group.day}`} className="text-caption font-semibold text-text-muted">
            {group.label}
          </h3>
          <ul className="divide-y divide-border">
            {group.items.map((transaction) => (
              <li key={transaction.id}>
                <TransactionItem transaction={transaction} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
