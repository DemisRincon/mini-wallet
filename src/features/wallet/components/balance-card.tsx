import { ArrowUpRight } from "lucide-react";
import type { Cents } from "@/domain/money/money.types";
import { ButtonLink } from "@/shared/ui/button-link";
import { Card } from "@/shared/ui/card";
import { Money } from "@/shared/ui/money";

/** Available balance and the main action of the app. */
export function BalanceCard({ balance }: { balance: Cents }) {
  return (
    <Card className="flex flex-col gap-4 p-5">
      {/* polite: after a transfer the new balance is announced without interrupting. */}
      <div aria-live="polite" className="flex flex-col gap-1">
        <h2 className="text-caption font-medium text-text-muted">Saldo disponible</h2>
        <Money amount={balance} className="text-display" />
      </div>
      <ButtonLink href="/transfer" size="lg" fullWidth>
        <ArrowUpRight aria-hidden className="size-5" />
        Enviar dinero
      </ButtonLink>
    </Card>
  );
}
