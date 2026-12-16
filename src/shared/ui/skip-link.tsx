/** First focusable element: lets keyboard users jump past the header (WCAG 2.4.1). */
export function SkipLink({
  targetId,
  label = "Saltar al contenido",
}: {
  targetId: string;
  label?: string;
}) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only z-overlay rounded-md bg-surface px-3 py-2 text-caption font-medium text-text shadow-md focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
    >
      {label}
    </a>
  );
}
