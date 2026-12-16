"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";

/**
 * Shares the receipt with the system sheet (Web Share API) where there is one, as on
 * phones; elsewhere it copies the text. Closing the sheet is not an error.
 */
export function ShareReceiptButton({ text }: { text: string }) {
  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Comprobante de envío", text });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Not allowed here (e.g. no user activation): fall back to copying.
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copiamos el comprobante");
    } catch {
      toast.error("No pudimos copiar el comprobante");
    }
  }

  return (
    <Button variant="secondary" size="lg" fullWidth onClick={() => void share()}>
      <Share2 aria-hidden="true" className="size-5" />
      Compartir comprobante
    </Button>
  );
}
