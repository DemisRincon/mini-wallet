"use client";

import { toast } from "sonner";
import { Button } from "@/shared/ui/button";

/** Toasts only confirm actions (ADR-016): one success, one neutral. */
export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => toast.success("Enviaste $250.00 a Luis Pérez")}
      >
        Toast de éxito
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => toast("Copiamos el folio del comprobante")}
      >
        Toast neutral
      </Button>
    </div>
  );
}
