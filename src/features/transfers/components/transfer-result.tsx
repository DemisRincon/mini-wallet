import type { ReactNode } from "react";
import type { Cents } from "@/domain/money/money.types";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { ButtonLink } from "@/shared/ui/button-link";
import { Money } from "@/shared/ui/money";
import type { SubmissionFailure } from "../submission.types";

type TransferResultProps = {
  failure: SubmissionFailure;
  /** The balance read from the server for this page, for the insufficient-funds case. */
  balance: Cents;
  onRetry: () => void;
  onVerify: () => void;
};

type ResultContent = { title: string; body: ReactNode; action: ReactNode };

/**
 * What went wrong and the one thing to do next, for each way a send can fail
 * (ADR-027). The `switch` is exhaustive: a new failure kind does not compile until it
 * has its screen here.
 */
function contentFor({ failure, balance, onRetry, onVerify }: TransferResultProps): ResultContent {
  const retry = (
    <Button size="lg" fullWidth onClick={onRetry}>
      Reintentar
    </Button>
  );
  const edit = (label: string) => (
    <ButtonLink href="/transfer" size="lg" fullWidth>
      {label}
    </ButtonLink>
  );

  switch (failure.kind) {
    case "network":
      return {
        title: "Se perdió la conexión",
        body: "No pudimos confirmar el envío. Puedes reintentarlo sin riesgo: nunca te cobraremos dos veces.",
        action: retry,
      };
    case "not_completed":
      return {
        title: "El envío no se realizó",
        body: "Lo verificamos y no se hizo ningún cargo. Puedes intentarlo de nuevo.",
        action: retry,
      };
    case "timeout":
      return {
        title: "La operación tardó demasiado",
        body: "Es posible que el envío sí se haya hecho. Verifica su estado antes de intentarlo otra vez.",
        action: (
          <Button size="lg" fullWidth onClick={onVerify}>
            Verificar estado
          </Button>
        ),
      };
    case "insufficient_funds":
      return {
        title: "No tienes saldo suficiente",
        body: (
          <>
            Tu saldo actual es <Money amount={balance} />. Cambia el monto e inténtalo de nuevo.
          </>
        ),
        action: edit("Editar monto"),
      };
    case "rejected":
      return {
        title: "No pudimos hacer el envío",
        body: (
          <ul className="list-disc pl-5">
            {failure.messages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        ),
        action: edit("Editar datos"),
      };
    case "session_expired":
      return {
        title: "Tu sesión terminó",
        body: "Por seguridad, vuelve a entrar. No se hizo ningún envío.",
        action: (
          <ButtonLink href="/login?reason=expired" size="lg" fullWidth>
            Entrar de nuevo
          </ButtonLink>
        ),
      };
    case "unknown":
      return {
        title: "No pudimos completar la transferencia",
        body: (
          <>
            Intenta más tarde. Si el problema sigue, comparte este código con soporte:{" "}
            <code className="font-mono font-semibold">{failure.supportCode}</code>
          </>
        ),
        action: (
          <ButtonLink href="/home" variant="secondary" size="lg" fullWidth>
            Volver al inicio
          </ButtonLink>
        ),
      };
  }
}

export function TransferResult(props: TransferResultProps) {
  const { title, body, action } = contentFor(props);
  return (
    <div className="flex flex-col gap-4">
      <Alert tone="danger" title={title}>
        {body}
      </Alert>
      {action}
    </div>
  );
}
