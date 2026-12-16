"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";

/** A button going through its busy state, as when a form is submitted. */
export function LoadingButtonDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1500);
      }}
    >
      {loading ? "Enviando…" : "Probar envío"}
    </Button>
  );
}
