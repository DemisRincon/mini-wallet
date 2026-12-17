/**
 * Known errors that this delivery does not fix, shown in the app and not only in the
 * docs (ADR-036). Where to read all of them.
 */
export const KNOWN_ISSUES_URL = "https://github.com/DemisRincon/mini-wallet#errores-conocidos";

export const vercelMemoryIssue = {
  title: "Error conocido de esta demo",
  description:
    "En Vercel, las páginas y la API pueden correr en instancias distintas, cada una con su propia memoria. Después de enviar dinero, el saldo o el comprobante pueden no coincidir entre pantallas. En local (bun dev) no pasa.",
} as const;

export const receiptMemoryIssue =
  "En la demo de Vercel, el comprobante puede haberse guardado en otra instancia del servidor. Si acabas de enviar, el envío sí se hizo; en local esto no pasa.";
