import type { ReactNode } from "react";

/** One titled block of the design system showcase. */
export function ShowcaseSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-border pt-6">
      <h2 className="text-title">{title}</h2>
      {children}
    </section>
  );
}
