import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { toCents } from "@/domain/money/money";
import type { Cents } from "@/domain/money/money.types";
import { env } from "@/server/env";
import { Alert } from "@/shared/ui/alert";
import { Avatar } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { StatusPill } from "@/shared/ui/status-pill";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { ListItem } from "@/shared/ui/list-item";
import { Money } from "@/shared/ui/money";
import { Skeleton } from "@/shared/ui/skeleton";
import { Spinner } from "@/shared/ui/spinner";
import { Stepper } from "@/shared/ui/stepper";
import { TextField } from "@/shared/ui/text-field";
import { AmountDemo } from "@/features/design-system/components/amount-demo";
import { LoadingButtonDemo } from "@/features/design-system/components/loading-button-demo";
import { RetryDemo } from "@/features/design-system/components/retry-demo";
import { ShowcaseSection } from "@/features/design-system/components/showcase-section";
import { ToastDemo } from "@/features/design-system/components/toast-demo";

// Not a static `metadata` export: it would still title the production 404 "Design system".
// In production the page's metadata wins over not-found's (notFound() is called from the
// page), so it carries the 404's title itself.
export function generateMetadata(): Metadata {
  const robots = { index: false, follow: false };
  return env.NODE_ENV === "production"
    ? { title: "Página no encontrada", robots }
    : { title: "Design system", robots };
}

// Literal class names so Tailwind generates them (ADR-016 tokens).
const SWATCHES = [
  ["bg", "bg-bg"],
  ["surface", "bg-surface"],
  ["surface-raised", "bg-surface-raised"],
  ["border", "bg-border"],
  ["border-strong", "bg-border-strong"],
  ["text", "bg-text"],
  ["text-muted", "bg-text-muted"],
  ["brand", "bg-brand"],
  ["brand-subtle", "bg-brand-subtle"],
  ["success", "bg-success"],
  ["success-subtle", "bg-success-subtle"],
  ["danger", "bg-danger"],
  ["danger-subtle", "bg-danger-subtle"],
  ["warning", "bg-warning"],
  ["warning-subtle", "bg-warning-subtle"],
  ["info", "bg-info"],
  ["info-subtle", "bg-info-subtle"],
] as const;

function cents(value: number): Cents {
  const result = toCents(value);
  if (!result.ok) throw new Error(`Invalid demo amount: ${value}`);
  return result.value;
}

/** Internal showcase of every primitive and state. Development only (ADR-016). */
export default function DesignSystemPage() {
  if (env.NODE_ENV === "production") notFound();

  return (
    <main className="app-container flex flex-col gap-8 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-caption font-medium text-text-muted">Solo en desarrollo</p>
        <h1 className="text-display">Design system</h1>
        <p className="text-body text-text-muted">
          Tokens y componentes de Mini Wallet. Cambia el tema del sistema para ver el modo oscuro.
        </p>
      </header>

      <ShowcaseSection title="Color">
        <ul className="grid grid-cols-3 gap-3">
          {SWATCHES.map(([name, className]) => (
            <li key={name} className="flex flex-col gap-1">
              <span className={`h-10 rounded-sm border border-border ${className}`} />
              <span className="text-caption text-text-muted">{name}</span>
            </li>
          ))}
        </ul>
      </ShowcaseSection>

      <ShowcaseSection title="Tipografía">
        <p className="text-display tabular-nums">$12,480.50</p>
        <p className="text-title">Título de sección</p>
        <p className="text-body">Texto de cuerpo para párrafos y listas.</p>
        <p className="text-caption text-text-muted">Texto secundario y etiquetas.</p>
      </ShowcaseSection>

      <ShowcaseSection title="Botones">
        <div className="flex flex-wrap gap-2">
          <Button>Primario</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="ghost">Fantasma</Button>
          <Button variant="danger">Peligro</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">Chico</Button>
          <Button size="md">Mediano</Button>
          <Button size="lg">Grande</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
        <LoadingButtonDemo />
        <Button fullWidth size="lg">
          Ancho completo
        </Button>
      </ShowcaseSection>

      <ShowcaseSection title="Campos">
        <TextField
          label="Correo o celular"
          placeholder="nombre@correo.com"
          hint="Usa el de tu cuenta."
        />
        <TextField
          label="Con error"
          defaultValue="ana@"
          error="Escribe un correo válido, por ejemplo nombre@correo.com."
        />
        <TextField label="Deshabilitado" defaultValue="No editable" disabled />
        <AmountDemo />
      </ShowcaseSection>

      <ShowcaseSection title="Feedback">
        <Alert tone="info" title="Información">
          Las transferencias entre cuentas de Mini Wallet son inmediatas.
        </Alert>
        <Alert tone="success" title="Listo" />
        <Alert tone="warning" title="Está tardando más de lo normal" />
        <Alert tone="danger" title="Saldo insuficiente">
          Tu saldo es de $120.00.
        </Alert>
        <div aria-busy="true" className="flex flex-col gap-2">
          <Spinner label="Cargando movimientos" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-5 w-full" />
        </div>
        <Card>
          <EmptyState
            title="Aún no tienes movimientos"
            description="Cuando envíes o recibas dinero, aparecerá aquí."
            action={<Button>Enviar dinero</Button>}
          />
        </Card>
        <Card>
          <RetryDemo />
        </Card>
      </ShowcaseSection>

      <ShowcaseSection title="Datos">
        <Stepper
          label="Pasos del envío"
          steps={["Destinatario", "Monto", "Confirmar"]}
          current={1}
        />
        <Card className="flex flex-col divide-y divide-border py-0">
          <ListItem
            leading={<Avatar name="Luis Pérez" />}
            title="Luis Pérez"
            description="Hoy, 10:30"
            trailing={<Money amount={cents(25_000)} direction="outgoing" />}
          />
          <ListItem
            leading={<Avatar name="Sofía Ramírez" />}
            title="Sofía Ramírez"
            description="Ayer, 18:05"
            trailing={<Money amount={cents(120_000)} direction="incoming" />}
          />
          <ListItem
            leading={<Avatar name="Diego Cruz" />}
            title="Diego Cruz"
            description="12 dic, 09:12"
            trailing={<StatusPill status="failed" />}
          />
        </Card>
        <div className="flex flex-wrap gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="brand">Marca</Badge>
          <StatusPill status="completed" />
          <StatusPill status="pending" />
          <StatusPill status="failed" />
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Notificaciones">
        <ToastDemo />
      </ShowcaseSection>
    </main>
  );
}
