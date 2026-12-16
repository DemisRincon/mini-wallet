import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type ListItemProps = {
  leading?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  trailing?: ReactNode;
  className?: string;
};

/** Layout for a row (contact, transaction). Wrap it in a button or link to make it interactive. */
export function ListItem({ leading, title, description, trailing, className }: ListItemProps) {
  return (
    <div className={cn("flex min-h-16 items-center gap-3 py-2", className)}>
      {leading}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body font-medium text-text">{title}</span>
        {description ? (
          <span className="truncate text-caption text-text-muted">{description}</span>
        ) : null}
      </div>
      {trailing ? <div className="shrink-0 text-right">{trailing}</div> : null}
    </div>
  );
}
